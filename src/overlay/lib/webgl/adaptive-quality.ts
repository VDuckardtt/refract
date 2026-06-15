/**
 * WebGL-specific adaptive quality governor + GPU capability detection.
 *
 * QUALITY TIERS (driven by sustained FPS):
 *   fps > 50  → full quality  (15×15 kernel, 1.0× capture scale)
 *   fps > 40  → medium        (11×11 kernel, 0.75× capture scale)
 *   fps > 30  → low           (7×7  kernel, 0.50× capture scale)
 *   fps ≤ 30  → survival      (7×7  kernel, 0.50× capture scale, gaze disabled)
 *
 * PERFORMANCE TARGETS:
 *   Correction pipeline:   < 8 ms  per frame  (60 fps, 8 ms budget)
 *   Screen capture latency: < 16 ms (one frame)
 *   Gaze-to-correction:    < 33 ms (two frames)
 *
 * THREAD OFFLOAD:
 *   createOffscreenCapableCanvas() attempts to hand the WebGL context to a
 *   Worker via transferControlToOffscreen() (Chromium 95+ / Electron 31+),
 *   freeing the main thread of all GPU command encoding.
 *
 * ZERO-COPY TEXTURE PATH:
 *   VideoUploader checks for WEBGL_texture_video at construction time. When
 *   present, texImage2D reads directly from the video pipeline buffer without
 *   a CPU round-trip. When absent it draws to a pooled intermediate canvas.
 */

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export interface QualitySettings {
  kernelSize: number;
  captureScale: number;
  /** When true the gaze-contingent blend is bypassed (full-frame passthrough). */
  gazeContingentDisabled?: boolean;
}

export interface GpuCapabilities {
  /** WEBGL_texture_video is available → direct video→texture without CPU copy. */
  zeroCopyTexture: boolean;
  /** OffscreenCanvas + transferControlToOffscreen() available (Electron 31+). */
  offscreenCanvas: boolean;
}

// ---------------------------------------------------------------------------
// AdaptiveQuality
// ---------------------------------------------------------------------------

export class AdaptiveQuality {
  private frames: number[] = [];
  private readonly windowSize: number = 30;

  /**
   * Tracks how many consecutive frames have been above the "increase" threshold
   * (instant fps > 55). A sustained streak of 60 frames unlocks an upgrade.
   */
  private highFpsStreak = 0;

  /** Append one frame's wall-clock render time (ms) and update the streak counter. */
  recordFrame(frameTimeMs: number): void {
    this.frames.push(frameTimeMs);
    if (this.frames.length > this.windowSize) {
      this.frames.shift();
    }

    const instantFps = frameTimeMs > 0 ? 1000 / frameTimeMs : Infinity;
    if (instantFps > 55) {
      this.highFpsStreak++;
    } else {
      this.highFpsStreak = 0;
    }
  }

  /** Rolling-average FPS derived from the last ≤30 frame times. Returns 0 before any frames. */
  getAverageFps(): number {
    if (this.frames.length === 0) return 0;
    let sum = 0;
    for (const t of this.frames) sum += t;
    const avgMs = sum / this.frames.length;
    return avgMs > 0 ? 1000 / avgMs : 0;
  }

  /**
   * Returns true when average FPS over the full window falls below 45.
   * Requires the window to be full so a single GC hitch never triggers a downgrade.
   */
  shouldReduce(): boolean {
    if (this.frames.length < this.windowSize) return false;
    return this.getAverageFps() < 45;
  }

  /**
   * Returns true after 60 consecutive frames with instantaneous FPS > 55.
   * The caller is responsible for resetting the streak (via resetStreak()) once
   * it acts on the upgrade so the same window doesn't trigger multiple upgrades.
   */
  shouldIncrease(): boolean {
    return this.highFpsStreak >= 60;
  }

  /** Call after acting on shouldIncrease() so the next decision is fresh. */
  resetStreak(): void {
    this.highFpsStreak = 0;
  }

  /** Discard the frame window — call after changing quality tier so stale measurements don't mislead. */
  resetWindow(): void {
    this.frames.length = 0;
  }

  getRecommendedSettings(): QualitySettings {
    const fps = this.getAverageFps();
    if (fps > 50) return { kernelSize: 15, captureScale: 1.0 };
    if (fps > 40) return { kernelSize: 11, captureScale: 0.75 };
    if (fps > 30) return { kernelSize: 7,  captureScale: 0.5 };
    return { kernelSize: 7, captureScale: 0.5, gazeContingentDisabled: true };
  }
}

// ---------------------------------------------------------------------------
// GPU capability detection
// ---------------------------------------------------------------------------

/**
 * Probe the WebGL context for capabilities relevant to the capture pipeline.
 * Safe to call once at startup; results are stable for the lifetime of the context.
 */
export function detectGpuCapabilities(gl: WebGL2RenderingContext): GpuCapabilities {
  return {
    // WEBGL_texture_video lets the GPU consume the video pipeline buffer
    // directly without a CPU-side pixel readback.
    zeroCopyTexture: gl.getExtension('WEBGL_texture_video') !== null,

    // OffscreenCanvas ships in Chromium 95+ (Electron 31+).
    offscreenCanvas:
      typeof OffscreenCanvas !== 'undefined' &&
      typeof HTMLCanvasElement.prototype.transferControlToOffscreen === 'function',
  };
}

// ---------------------------------------------------------------------------
// OffscreenCanvas helper
// ---------------------------------------------------------------------------

export interface OffscreenCanvasResult {
  /** The placeholder <canvas> that remains in the DOM. */
  canvas: HTMLCanvasElement;
  /**
   * Transferred OffscreenCanvas for posting to a Worker, or null when the
   * browser doesn't support transferControlToOffscreen().
   * Note: once transferred the main-thread canvas has no context — all GL
   * calls must go through the Worker.
   */
  offscreen: OffscreenCanvas | null;
}

/**
 * Create a canvas and, where supported, transfer its rendering control to an
 * OffscreenCanvas so WebGL commands can be dispatched from a Worker thread,
 * keeping the main thread free for input handling.
 *
 * Electron 31 (Chromium 122) fully supports this path.
 */
export function createOffscreenCapableCanvas(
  width: number,
  height: number,
): OffscreenCanvasResult {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  if (typeof HTMLCanvasElement.prototype.transferControlToOffscreen === 'function') {
    const offscreen = canvas.transferControlToOffscreen();
    return { canvas, offscreen };
  }

  return { canvas, offscreen: null };
}

// ---------------------------------------------------------------------------
// VideoUploader — zero-copy with intermediate-canvas fallback
// ---------------------------------------------------------------------------

/**
 * Handles the video → WebGL texture upload on each frame.
 *
 * Probes for WEBGL_texture_video at construction time:
 *   - Present:  texImage2D reads straight from the capture pipeline buffer
 *               (the GPU driver owns the pixels; no CPU copy).
 *   - Absent:   draws the video into a pooled 2D canvas then uploads those
 *               pixels, which costs one CPU readback per frame but is still
 *               single-buffer (the pool avoids per-frame allocation).
 */
export class VideoUploader {
  private readonly zeroCopy: boolean;
  private fallbackCanvas: HTMLCanvasElement | null = null;
  private fallbackCtx: CanvasRenderingContext2D | null = null;

  constructor(gl: WebGL2RenderingContext) {
    this.zeroCopy = gl.getExtension('WEBGL_texture_video') !== null;
  }

  get isZeroCopy(): boolean {
    return this.zeroCopy;
  }

  /**
   * Upload the current video frame into `texture`.
   * Must be called after gl.bindTexture — leaves TEXTURE_2D unbound on exit.
   */
  upload(
    gl: WebGL2RenderingContext,
    texture: WebGLTexture,
    video: HTMLVideoElement,
  ): void {
    if (video.readyState < 2) return;

    gl.bindTexture(gl.TEXTURE_2D, texture);

    if (this.zeroCopy) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    } else {
      this.uploadViaCanvas(gl, video);
    }

    gl.bindTexture(gl.TEXTURE_2D, null);
  }

  private uploadViaCanvas(
    gl: WebGL2RenderingContext,
    video: HTMLVideoElement,
  ): void {
    const { videoWidth: w, videoHeight: h } = video;

    // Re-create the pool canvas only when dimensions change (rare after init).
    if (!this.fallbackCanvas || this.fallbackCanvas.width !== w || this.fallbackCanvas.height !== h) {
      this.fallbackCanvas = document.createElement('canvas');
      this.fallbackCanvas.width = w;
      this.fallbackCanvas.height = h;
      this.fallbackCtx = this.fallbackCanvas.getContext('2d', { willReadFrequently: false });
    }

    if (!this.fallbackCtx) return;
    this.fallbackCtx.drawImage(video, 0, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.fallbackCanvas);
  }

  dispose(): void {
    this.fallbackCanvas = null;
    this.fallbackCtx = null;
  }
}
