import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePrescriptionStore } from '../lib/store/prescription-store'
import { CorrectionControls } from '../components/correction/CorrectionControls'
import type { EyePrescription } from '../lib/types/prescription'

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtDiop(d: number): string {
  return `${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(2)}`
}

// ── Status dot ────────────────────────────────────────────────────────────────

function StatusDot({ active }: { active: boolean }) {
  return (
    <span
      className="inline-block rounded-full flex-shrink-0"
      style={{
        width: 8,
        height: 8,
        background: active ? '#34D399' : '#253580',
        boxShadow: active ? '0 0 6px rgba(52,211,153,0.6)' : 'none',
        transition: 'all 0.2s ease',
      }}
    />
  )
}

// ── Toggle ────────────────────────────────────────────────────────────────────

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onChange}
      className="relative flex-shrink-0 cursor-pointer p-0 outline-none border-none transition-all duration-150"
      style={{
        width: 40,
        height: 24,
        borderRadius: 12,
        background: on
          ? 'linear-gradient(135deg, #7B5CF0 0%, #4B8AF0 100%)'
          : '#1E2D60',
        boxShadow: on ? '0 0 8px rgba(75,138,240,0.35)' : 'none',
      }}
    >
      <span
        className="absolute rounded-full bg-white"
        style={{
          width: 18,
          height: 18,
          top: 3,
          left: on ? 19 : 3,
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
          transition: 'left 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      />
    </button>
  )
}

// ── Prescription row ──────────────────────────────────────────────────────────

function RxRow({ label, rx }: { label: 'OD' | 'OS'; rx: EyePrescription }) {
  const hasCyl = rx.cylinder != null && rx.cylinder !== 0

  return (
    <div className="flex items-baseline gap-4">
      {/* Eye label */}
      <span className="text-label uppercase text-text-tertiary w-8 flex-shrink-0 font-medium tracking-widest">
        {label}
      </span>

      {/* Sphere */}
      <span className="font-mono text-text-primary text-4xl leading-none">
        {fmtDiop(rx.sphere)}
      </span>

      {!hasCyl && (
        <span className="font-mono text-text-tertiary text-xl leading-none">DS</span>
      )}

      {hasCyl && rx.cylinder != null && (
        <>
          <span className="font-mono text-text-tertiary text-2xl leading-none">/</span>
          <span className="font-mono text-text-primary text-4xl leading-none">
            {fmtDiop(rx.cylinder)}
          </span>
          <span className="font-mono text-text-tertiary text-2xl leading-none">×</span>
          <span className="font-mono text-text-primary text-4xl leading-none">
            {rx.axis ?? 0}
          </span>
        </>
      )}
    </div>
  )
}

// ── Quick action card ─────────────────────────────────────────────────────────

type QuickAction = {
  label: string
  path: string
  Icon: React.FC<{ className?: string }>
}

function QuickActionCard({ label, path, Icon }: QuickAction) {
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={() => navigate(path)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={[
        'flex-1 h-[88px] flex flex-col items-start justify-center gap-2',
        'bg-bg-elevated rounded-card-lg px-5 cursor-pointer outline-none',
        'border transition-all duration-150',
        hovered ? 'border-border-brand shadow-glow-brand' : 'border-border-subtle',
      ].join(' ')}
      style={{
        borderTopColor: hovered
          ? 'rgba(75,138,240,0.5)'
          : 'rgba(255,255,255,0.04)',
      }}
    >
      <Icon className="text-color-blue" />
      <span className="text-heading-sm text-text-primary">{label}</span>
    </button>
  )
}

// ── Quick actions data ────────────────────────────────────────────────────────

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: 'Exam',
    path: '/exam',
    Icon: ({ className }) => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className={className}>
        <circle cx="12" cy="12" r="3" />
        <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
      </svg>
    ),
  },
  {
    label: 'Prescription',
    path: '/prescription',
    Icon: ({ className }) => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className={className}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="16" y2="17" />
      </svg>
    ),
  },
  {
    label: 'Settings',
    path: '/settings',
    Icon: ({ className }) => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
        className={className}>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
]

// ── Home ──────────────────────────────────────────────────────────────────────

export function Home() {
  const navigate = useNavigate()

  const prescription       = usePrescriptionStore((s) => s.prescription)
  const correctionEnabled  = usePrescriptionStore((s) => s.correctionEnabled)
  const eyeTrackingCalibrated = usePrescriptionStore((s) => s.eyeTrackingCalibrated)
  const viewingDistanceCm  = usePrescriptionStore((s) => s.viewingDistanceCm)
  const activeEye          = usePrescriptionStore((s) => s.activeEye)
  const toggleCorrection   = usePrescriptionStore((s) => s.toggleCorrection)

  const eyeLabel = activeEye === 'both' ? 'Both' : activeEye

  const stats = [
    {
      label: 'Eye tracking',
      value: eyeTrackingCalibrated ? 'Calibrated ✓' : 'Not calibrated',
    },
    { label: 'Distance', value: `${viewingDistanceCm} cm` },
    { label: 'Eye',      value: eyeLabel },
  ]

  return (
    <div
      className="relative flex h-full overflow-hidden bg-bg-primary"
      style={{ padding: '32px 36px 32px 40px', gap: 28 }}
    >
      {/* Shortcut chip */}
      <div className="absolute top-5 right-9 z-10 px-[11px] py-[5px] bg-bg-elevated border border-border-subtle rounded-full">
        <span className="font-mono text-caption text-text-tertiary tracking-wide">
          ⌘ Shift V
        </span>
      </div>

      {/* ── Left column ─────────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col min-w-0">

        {prescription ? (
          /* ── Prescription hero ── */
          <div className="relative flex flex-col">

            {/* Radial glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(600px circle at 50% 35%, rgba(75,138,240,0.05) 0%, transparent 70%)',
              }}
            />

            {/* Status */}
            <div className="flex items-center justify-center gap-2 mb-3 relative z-[1]">
              <StatusDot active={correctionEnabled} />
              <span className="text-body-sm text-text-secondary">
                {correctionEnabled ? 'Correction active' : 'Correction inactive'}
              </span>
            </div>

            {/* Rx values */}
            <div className="flex flex-col gap-4 relative z-[1] py-2">
              <RxRow label="OD" rx={prescription.OD} />
              <RxRow label="OS" rx={prescription.OS} />
            </div>

            {/* Toggle row */}
            <div className="flex items-center justify-between bg-bg-elevated border border-border-subtle rounded-card px-5 py-3 mt-8 relative z-[1]">
              <span className="text-body-sm text-text-secondary">Correction</span>
              <Toggle on={correctionEnabled} onChange={toggleCorrection} />
            </div>

            {/* Stats row */}
            <div className="flex items-center mt-4 relative z-[1]">
              {stats.map((stat, i) => (
                <div
                  key={stat.label}
                  className="flex-1 flex items-center justify-center gap-1.5 relative"
                >
                  {i > 0 && (
                    <div
                      className="absolute left-0 top-1/2 -translate-y-1/2"
                      style={{
                        width: 1,
                        height: 16,
                        background: 'rgba(75,94,191,0.3)',
                      }}
                    />
                  )}
                  <span className="text-caption text-text-tertiary">{stat.label}</span>
                  <span className="text-body-sm font-medium text-text-primary">
                    {stat.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ── No prescription CTA ── */
          <div className="flex flex-1 flex-col items-center justify-center gap-6 py-16">
            <h2 className="text-heading-md text-text-primary text-center max-w-[280px]">
              Set up your prescription to get started
            </h2>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/exam')}
                className="px-5 py-2.5 rounded-btn text-body-sm font-medium text-text-on-brand cursor-pointer border-none outline-none transition-all duration-150 hover:brightness-110"
                style={{
                  background: 'linear-gradient(135deg, #7B5CF0 0%, #4B8AF0 100%)',
                }}
              >
                Take Eye Exam →
              </button>
              <button
                onClick={() => navigate('/prescription')}
                className="px-5 py-2.5 rounded-btn text-body-sm font-medium text-text-secondary bg-bg-elevated border border-border-default cursor-pointer outline-none transition-all duration-150 hover:border-border-brand hover:text-text-primary"
              >
                Enter Prescription
              </button>
            </div>
          </div>
        )}

        {/* ── Quick actions — pinned to bottom ── */}
        <div className="flex gap-4 mt-auto pt-8">
          {QUICK_ACTIONS.map((a) => (
            <QuickActionCard key={a.label} {...a} />
          ))}
        </div>
      </div>

      {/* ── Right column: correction controls ── */}
      <div className="flex-shrink-0 self-start sticky top-0">
        <CorrectionControls />
      </div>
    </div>
  )
}

export default Home
