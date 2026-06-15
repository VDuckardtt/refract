import { useEffect, useRef, useState } from 'react'
import { FaceTracker } from '../../lib/eyetracking/mediapipe'
import { usePrescriptionStore } from '../../lib/store/prescription-store'

// ---------------------------------------------------------------------------
// Gauge geometry
//
// Semicircular arc: center (cx=40, cy=50) in an 80×56 SVG, radius=28.
// 0° = 12 o'clock, clockwise. Arc runs from 9 o'clock (270°) to 3 o'clock
// (90°) passing through 12 o'clock — a 180° upward-opening gauge.
//
// Distance → angle:  angle = 270 + ((cm - 30) / 60) * 180
//   30 cm → 270° (9 o'clock, left end)
//   60 cm →   0° (12 o'clock, top centre)
//   90 cm →  90° (3 o'clock, right end)
// ---------------------------------------------------------------------------

const CX = 40, CY = 50, R = 28

function polarXY(deg: number): { x: number; y: number } {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) }
}

/** Clockwise SVG arc path from startDeg to endDeg. */
function arc(startDeg: number, endDeg: number): string {
  const s     = polarXY(startDeg)
  const e     = polarXY(endDeg)
  const sweep = ((endDeg - startDeg) % 360 + 360) % 360
  const large = sweep > 180 ? 1 : 0
  return `M ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)}`
}

function cmToAngle(cm: number): number {
  return 270 + (Math.min(Math.max(cm, 30), 90) - 30) / 60 * 180
}

// ---------------------------------------------------------------------------
// Distance zone helpers
// ---------------------------------------------------------------------------

type Zone = 'danger' | 'warning' | 'ok'

function getZone(cm: number): Zone {
  if (cm >= 50 && cm <= 70) return 'ok'
  if (cm >= 40 && cm <= 85) return 'warning'
  return 'danger'
}

const ZONE_COLOR: Record<Zone, string> = {
  ok:      '#34D399',
  warning: '#FBBF24',
  danger:  '#F87171',
}

// ---------------------------------------------------------------------------
// DistancePill — collapsed 32px indicator
// ---------------------------------------------------------------------------

function DistancePill({ distanceCm }: { distanceCm: number }): JSX.Element {
  const color = ZONE_COLOR[getZone(distanceCm)]

  return (
    <div
      style={{
        display:        'flex',
        alignItems:     'center',
        gap:            6,
        height:         32,
        padding:        '0 10px',
        borderRadius:   9999,
        background:     'rgba(15,22,53,0.92)',
        border:         '1px solid rgba(75,94,191,0.18)',
        backdropFilter: 'blur(8px)',
        animation:      'fdmFadeIn 0.15s ease',
      }}
    >
      <div
        style={{
          width:        8,
          height:       8,
          borderRadius: '50%',
          background:   color,
          flexShrink:   0,
          boxShadow:    `0 0 6px ${color}80`,
        }}
      />
      <span
        style={{
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          fontSize:   12,
          color:      '#8BADC8',
          lineHeight: 1,
          userSelect: 'none',
        }}
      >
        {distanceCm} cm
      </span>
    </div>
  )
}

// ---------------------------------------------------------------------------
// DistanceGauge — expanded 80×80 arc gauge
// ---------------------------------------------------------------------------

function DistanceGauge({ distanceCm }: { distanceCm: number }): JSX.Element {
  const zone     = getZone(distanceCm)
  const dotColor = ZONE_COLOR[zone]
  const angle    = cmToAngle(distanceCm)
  const dot      = polarXY(angle)

  // Precomputed zone boundary angles
  // 30 cm=270°, 50 cm=330°, 70 cm=30°, 90 cm=90°
  const A_30 = 270, A_50 = 330, A_70 = 30, A_90 = 90

  return (
    <div
      style={{
        background:     'rgba(15,22,53,0.96)',
        border:         '1px solid rgba(75,94,191,0.18)',
        borderRadius:   12,
        padding:        '10px 12px 8px',
        width:          104,
        backdropFilter: 'blur(8px)',
        animation:      'fdmFadeIn 0.15s ease',
      }}
    >
      {/* Arc SVG — 80 wide × 56 tall; arc fits in upper 50px */}
      <svg
        width={80}
        height={56}
        style={{ display: 'block', overflow: 'visible' }}
      >
        {/* Background track */}
        <path
          d={arc(A_30, A_90)}
          fill="none"
          stroke="rgba(75,94,191,0.15)"
          strokeWidth={5}
          strokeLinecap="round"
        />

        {/* Too-close zone (30–50 cm) — amber */}
        <path
          d={arc(A_30, A_50)}
          fill="none"
          stroke="rgba(251,191,36,0.45)"
          strokeWidth={5}
          strokeLinecap="round"
        />

        {/* Ideal zone (50–70 cm) — success green */}
        <path
          d={arc(A_50, A_70)}
          fill="none"
          stroke="rgba(52,211,153,0.55)"
          strokeWidth={5}
          strokeLinecap="round"
        />

        {/* Too-far zone (70–90 cm) — amber */}
        <path
          d={arc(A_70, A_90)}
          fill="none"
          stroke="rgba(251,191,36,0.45)"
          strokeWidth={5}
          strokeLinecap="round"
        />

        {/* Current position dot */}
        <circle
          cx={dot.x}
          cy={dot.y}
          r={4.5}
          fill={dotColor}
          style={{ filter: `drop-shadow(0 0 4px ${dotColor}80)` }}
        />

        {/* Distance readout in the gauge well */}
        <text
          x={40}
          y={51}
          textAnchor="middle"
          fill="#8BADC8"
          fontSize={11}
          fontFamily="'JetBrains Mono', 'Fira Code', monospace"
          style={{ userSelect: 'none' }}
        >
          {distanceCm} cm
        </text>
      </svg>

      {/* Zone labels */}
      <div
        style={{
          display:        'flex',
          justifyContent: 'space-between',
          marginTop:      4,
        }}
      >
        <span
          style={{
            fontSize:   9,
            color:      '#4E6B8F',
            fontFamily: 'Inter, -apple-system, sans-serif',
            userSelect: 'none',
          }}
        >
          Too close
        </span>
        <span
          style={{
            fontSize:   9,
            color:      '#4E6B8F',
            fontFamily: 'Inter, -apple-system, sans-serif',
            userSelect: 'none',
          }}
        >
          Too far
        </span>
      </div>
      <div style={{ textAlign: 'center', marginTop: 1 }}>
        <span
          style={{
            fontSize:   9,
            color:      '#34D399',
            fontFamily: 'Inter, -apple-system, sans-serif',
            userSelect: 'none',
          }}
        >
          Ideal
        </span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// CSS injected once for entry animations
// ---------------------------------------------------------------------------

const STYLES = `
  @keyframes fdmFadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to   { opacity: 1; transform: translateY(0);   }
  }
`

// ---------------------------------------------------------------------------
// FaceDistanceMonitor
// ---------------------------------------------------------------------------

// Minimum change in cm that triggers a store update (avoids thrashing PSF
// recomputation on noisy small fluctuations).
const STORE_UPDATE_THRESHOLD_CM = 5

export function FaceDistanceMonitor(): JSX.Element {
  const [distanceCm, setDistanceCm]   = useState<number | null>(null)
  const [isHovered,  setIsHovered]    = useState(false)

  const videoRef          = useRef<HTMLVideoElement>(null)
  const streamRef         = useRef<MediaStream | null>(null)
  const trackerRef        = useRef<FaceTracker | null>(null)
  const lastReportedRef   = useRef<number>(0)
  const setViewingDistance = usePrescriptionStore((s) => s.setViewingDistance)

  // ── Camera + tracker lifecycle ──────────────────────────────────────────
  useEffect(() => {
    let cancelled  = false
    const tracker  = new FaceTracker()
    trackerRef.current = tracker

    async function start(): Promise<void> {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 240 } },
        })
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return }

        streamRef.current = stream
        const video = videoRef.current
        if (!video) return

        video.srcObject = stream
        await video.play()

        await tracker.initialize(video)
        if (!cancelled) tracker.startProcessing(video)
      } catch {
        // Camera unavailable — component stays invisible.
      }
    }

    start()

    // Poll face data at ~4 Hz — smooth enough for a distance indicator.
    const poll = setInterval(() => {
      if (cancelled) return
      const data = tracker.getLatestFaceData()
      if (!data) { setDistanceCm(null); return }

      const rounded = Math.round(data.distanceCm)
      setDistanceCm(rounded)

      // Only recompute PSF kernels when distance shifts meaningfully.
      if (Math.abs(rounded - lastReportedRef.current) >= STORE_UPDATE_THRESHOLD_CM) {
        lastReportedRef.current = rounded
        setViewingDistance(rounded)
      }
    }, 250)

    return () => {
      cancelled = true
      clearInterval(poll)
      tracker.stop()
      streamRef.current?.getTracks().forEach((t) => t.stop())
      trackerRef.current = null
    }
  }, [setViewingDistance])

  // ── Visibility logic ────────────────────────────────────────────────────
  const outOfRange  = distanceCm !== null && getZone(distanceCm) !== 'ok'
  const shouldShow  = distanceCm !== null && (isHovered || outOfRange)

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <>
      <style>{STYLES}</style>

      {/* Hidden video element — only needed for face detection, never shown */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          position:      'absolute',
          pointerEvents: 'none',
          opacity:       0,
          width:         320,
          height:        240,
        }}
      />

      {/* Floating indicator */}
      {shouldShow && (
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            position: 'fixed',
            bottom:   16,
            left:     16,
            zIndex:   1000,
          }}
        >
          {isHovered
            ? <DistanceGauge distanceCm={distanceCm!} />
            : <DistancePill  distanceCm={distanceCm!} />
          }
        </div>
      )}

      {/* Hover trigger zone when within range (pill hidden but gauge still accessible) */}
      {!shouldShow && distanceCm !== null && (
        <div
          onMouseEnter={() => setIsHovered(true)}
          style={{
            position: 'fixed',
            bottom:   0,
            left:     0,
            width:    80,
            height:   40,
            zIndex:   999,
          }}
        />
      )}
    </>
  )
}

export default FaceDistanceMonitor
