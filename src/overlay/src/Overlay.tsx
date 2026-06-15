import { useEffect, useRef } from 'react'
import type { OverlayState } from '../../renderer/lib/types/prescription'

const DEFAULT_STATE: OverlayState = {
  enabled: false,
  mode: 'none',
  strength: 0,
  gazePoint: null,
  kernelOD: null,
  kernelOS: null,
  fovealRadius: 100,
  tracking: 'cursor',
}

// ── Overlay ────────────────────────────────────────────────────────────────────
//
// A CSS lens that blurs the real OS desktop behind this transparent window.
// backdrop-filter targets whatever DWM composites behind the window, so the
// desktop content always shows through, slightly blurred. This replaces the
// WebGL screen-capture approach which was producing a solid black circle when
// the desktopCapturer frames were unavailable or the kernel produced dark output.
//
// Mode affects the visual character of the blur:
//   correction / default  →  subtle 2–4px blur + 8% brightness boost (clarity lens)
//   simulation            →  heavy 8–20px blur (simulates uncorrected vision)

export default function Overlay() {
  const stateRef  = useRef<OverlayState>(DEFAULT_STATE)
  const lensRef   = useRef<HTMLDivElement>(null)
  const dotRef    = useRef<HTMLDivElement>(null)
  const rafRef    = useRef<number>(0)
  const unsubRef  = useRef<(() => void) | null>(null)

  useEffect(() => {
    unsubRef.current = window.overlayAPI.onOverlayStateUpdate((state) => {
      stateRef.current = state
    })

    function tick() {
      rafRef.current = requestAnimationFrame(tick)
      const s    = stateRef.current
      const lens = lensRef.current
      const dot  = dotRef.current
      if (!lens || !dot) return

      if (!s.enabled || s.strength < 0.01) {
        lens.style.display = 'none'
        dot.style.display  = 'none'
        return
      }

      const W  = window.screen.width
      const H  = window.screen.height
      const cx = s.gazePoint != null && Number.isFinite(s.gazePoint.x) ? s.gazePoint.x : W / 2
      const cy = s.gazePoint != null && Number.isFinite(s.gazePoint.y) ? s.gazePoint.y : H / 2
      const r  = s.fovealRadius
      const st = s.strength

      // ── Mode-based visual parameters ─────────────────────────────────────────
      let blurPx: number
      let ringColor: string
      let glowInner: string
      let glowOuter: string
      let brightMod: number

      if (s.mode === 'simulation') {
        // Heavy blur — simulates what uncorrected vision looks like
        blurPx     = 4 + st * 18
        brightMod  = 0.95
        ringColor  = `rgba(251,191,36,${0.35 + st * 0.25})`
        glowInner  = `rgba(251,191,36,${0.06 * st})`
        glowOuter  = `rgba(251,191,36,${0.22 * st})`
      } else {
        // Subtle clarity lens — mild blur with a brightness nudge
        blurPx     = 1.5 + st * 2.5
        brightMod  = 1.0 + st * 0.10
        ringColor  = `rgba(75,138,240,${0.35 + st * 0.25})`
        glowInner  = `rgba(75,138,240,${0.06 * st})`
        glowOuter  = `rgba(75,138,240,${0.20 * st})`
      }

      const bfValue = `blur(${blurPx.toFixed(1)}px) brightness(${brightMod.toFixed(3)})`

      // ── Position & style lens ─────────────────────────────────────────────────
      lens.style.display  = 'block'
      lens.style.left     = `${cx - r}px`
      lens.style.top      = `${cy - r}px`
      lens.style.width    = `${r * 2}px`
      lens.style.height   = `${r * 2}px`
      lens.style.opacity  = String(Math.min(1, st))

      lens.style.backdropFilter          = bfValue
      ;(lens.style as unknown as Record<string,string>).WebkitBackdropFilter = bfValue

      lens.style.border     = `1.5px solid ${ringColor}`
      lens.style.boxShadow  = [
        `0 0 ${(r * 0.4).toFixed(0)}px ${glowOuter}`,
        `inset 0 0 ${(r * 0.2).toFixed(0)}px ${glowInner}`,
      ].join(', ')

      // ── Center dot ────────────────────────────────────────────────────────────
      dot.style.display    = 'block'
      dot.style.left       = `${cx - 3}px`
      dot.style.top        = `${cy - 3}px`
      dot.style.background = ringColor
    }

    tick()

    return () => {
      cancelAnimationFrame(rafRef.current)
      unsubRef.current?.()
    }
  }, [])

  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'transparent',
      overflow: 'visible',
      pointerEvents: 'none',
    }}>
      {/* Foveal lens — backdrop-filter blurs OS desktop behind this window */}
      <div
        ref={lensRef}
        style={{
          position: 'fixed',
          borderRadius: '50%',
          pointerEvents: 'none',
          display: 'none',
        }}
      />

      {/* Center fixation dot */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          width: 6, height: 6,
          borderRadius: '50%',
          pointerEvents: 'none',
          display: 'none',
          opacity: 0.7,
        }}
      />
    </div>
  )
}
