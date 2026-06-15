import { useState, useEffect, useRef, useReducer, useCallback } from 'react'
import { usePrescriptionStore } from '../lib/store/prescription-store'

// ── Types ─────────────────────────────────────────────────────────────────────

export type TestId = 'letter' | 'contrast' | 'reading'

export interface TestResult {
  /** Normalised 0-100 score with correction ON */
  correctedScore: number
  /** Normalised 0-100 score with correction OFF */
  uncorrectedScore: number
  /** (corrected - uncorrected) / uncorrected × 100 */
  improvementPct: number
  /** Human-readable label (e.g. "142 wpm") */
  correctedLabel: string
  uncorrectedLabel: string
  completedAt: Date
}

export interface ValidationResults {
  tests: Partial<Record<TestId, TestResult>>
  prescription: ReturnType<typeof usePrescriptionStore.getState>['prescription']
  os: string
  date: string
}

// ── Small shared primitives ───────────────────────────────────────────────────

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onChange}
      className="relative flex-shrink-0 cursor-pointer p-0 outline-none border-none transition-all duration-150"
      style={{
        width: 40, height: 24, borderRadius: 12,
        background: on ? 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' : '#1E2D60',
        boxShadow: on ? '0 0 8px rgba(75,138,240,0.35)' : 'none',
      }}
    >
      <span
        className="absolute rounded-full bg-white"
        style={{
          width: 18, height: 18, top: 3, left: on ? 19 : 3,
          boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
          transition: 'left 0.25s cubic-bezier(0.34,1.56,0.64,1)',
        }}
      />
    </button>
  )
}

function Badge({ variant, children }: { variant: 'neutral' | 'success'; children: React.ReactNode }) {
  const styles = variant === 'success'
    ? 'text-color-success bg-[rgba(52,211,153,0.10)] border border-[rgba(52,211,153,0.25)]'
    : 'text-text-tertiary bg-bg-elevated border border-border-subtle'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-badge text-caption font-medium ${styles}`}>
      {children}
    </span>
  )
}

// ── Row layout ────────────────────────────────────────────────────────────────

interface TestRowProps {
  icon: React.ReactNode
  title: string
  description: string
  status: React.ReactNode
  action: React.ReactNode
  extra?: React.ReactNode
}

function TestRow({ icon, title, description, status, action, extra }: TestRowProps) {
  return (
    <div className="border-b border-border-subtle py-5">
      <div className="flex items-center gap-4">
        <span className="flex-shrink-0 text-text-tertiary" style={{ width: 20 }}>{icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-heading-sm text-text-primary">{title}</p>
          <p className="text-body-sm text-text-secondary mt-0.5">{description}</p>
        </div>
        <div className="flex-shrink-0 flex items-center gap-3">
          {status}
          {action}
        </div>
      </div>
      {extra && (
        <div className="mt-3 pl-9 flex items-center gap-2">
          {extra}
        </div>
      )}
    </div>
  )
}

// ── Button helpers ────────────────────────────────────────────────────────────

function BtnSecondary({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="h-8 px-4 rounded-btn text-body-sm font-medium text-text-primary bg-bg-elevated border border-border-default cursor-pointer outline-none transition-all duration-150 hover:border-border-brand hover:text-text-primary disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  )
}

function BtnGhost({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="h-8 px-4 rounded-btn text-body-sm font-medium text-color-interactive bg-transparent border-none cursor-pointer outline-none transition-opacity duration-150 hover:opacity-70"
    >
      {children}
    </button>
  )
}

// ── SVG bar chart ─────────────────────────────────────────────────────────────

const CHART_GROUPS: { id: TestId; label: string }[] = [
  { id: 'letter',   label: 'Letter' },
  { id: 'contrast', label: 'Contrast' },
  { id: 'reading',  label: 'Speed' },
]

function ResultsChart({ results }: { results: Partial<Record<TestId, TestResult>> }) {
  const W = 440
  const H = 140
  const PAD_LEFT = 40
  const PAD_BOTTOM = 32
  const PAD_TOP = 12
  const chartH = H - PAD_BOTTOM - PAD_TOP
  const chartW = W - PAD_LEFT - 12

  const groupW = chartW / 3
  const barW = 18
  const gap = 6

  return (
    <svg
      width={W} height={H}
      aria-label="Validation results chart"
      style={{ overflow: 'visible' }}
    >
      {/* Y-axis label */}
      <text
        x={8} y={PAD_TOP + chartH / 2}
        transform={`rotate(-90,8,${PAD_TOP + chartH / 2})`}
        fill="#4E6B8F"
        fontSize={10} fontFamily="JetBrains Mono, monospace"
        textAnchor="middle"
      >
        % score
      </text>

      {/* Y-axis line */}
      <line x1={PAD_LEFT} y1={PAD_TOP} x2={PAD_LEFT} y2={PAD_TOP + chartH} stroke="#4E6B8F" strokeWidth={1} />

      {/* X-axis line */}
      <line x1={PAD_LEFT} y1={PAD_TOP + chartH} x2={W - 12} y2={PAD_TOP + chartH} stroke="#4E6B8F" strokeWidth={1} />

      {CHART_GROUPS.map(({ id, label }, gi) => {
        const result = results[id]
        const cx = PAD_LEFT + gi * groupW + groupW / 2

        const corrH = result ? (result.correctedScore / 100) * chartH : chartH * 0.5
        const uncorrH = result ? (result.uncorrectedScore / 100) * chartH : chartH * 0.5
        const opacity = result ? 1 : 0.2

        return (
          <g key={id}>
            {/* Corrected bar */}
            <rect
              x={cx - barW - gap / 2}
              y={PAD_TOP + chartH - corrH}
              width={barW}
              height={corrH}
              fill="#4B8AF0"
              opacity={opacity}
              rx={2}
            />
            {/* Uncorrected bar */}
            <rect
              x={cx + gap / 2}
              y={PAD_TOP + chartH - uncorrH}
              width={barW}
              height={uncorrH}
              fill="#1E2D60"
              opacity={opacity}
              rx={2}
            />
            {/* X-axis label */}
            <text
              x={cx} y={H - 8}
              fill="#4E6B8F"
              fontSize={10} fontFamily="Inter, sans-serif"
              textAnchor="middle"
            >
              {label}
            </text>
            {/* Improvement callout */}
            {result && result.improvementPct > 0 && (
              <text
                x={cx} y={PAD_TOP + chartH - Math.max(corrH, uncorrH) - 6}
                fill="#34D399"
                fontSize={9} fontFamily="JetBrains Mono, monospace"
                textAnchor="middle"
              >
                +{result.improvementPct.toFixed(0)}%
              </text>
            )}
          </g>
        )
      })}

      {/* Legend */}
      <g transform={`translate(${PAD_LEFT + 4},${PAD_TOP})`}>
        <rect x={0} y={0} width={8} height={8} fill="#4B8AF0" rx={1} />
        <text x={11} y={8} fill="#8BADC8" fontSize={9} fontFamily="Inter, sans-serif">Corrected</text>
        <rect x={68} y={0} width={8} height={8} fill="#1E2D60" rx={1} />
        <text x={79} y={8} fill="#8BADC8" fontSize={9} fontFamily="Inter, sans-serif">Uncorrected</text>
      </g>
    </svg>
  )
}

// ── Snellen data (mirrors SnellenChart.tsx constants) ─────────────────────────

const SLOAN = ['C','D','H','K','N','O','R','S','V','Z'] as const
const ROWS = [
  { acuity: '20/200', denom: 200, count: 1 },
  { acuity: '20/100', denom: 100, count: 2 },
  { acuity: '20/70',  denom: 70,  count: 3 },
  { acuity: '20/50',  denom: 50,  count: 4 },
  { acuity: '20/40',  denom: 40,  count: 5 },
  { acuity: '20/30',  denom: 30,  count: 6 },
  { acuity: '20/20',  denom: 20,  count: 7 },
] as const

function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildAcuityRows() {
  return ROWS.map(r => ({
    acuity: r.acuity,
    denom: r.denom,
    letters: shuffle(SLOAN).slice(0, r.count),
  }))
}

// ── TEST 1 — LETTER ACUITY ────────────────────────────────────────────────────

interface AcuityRunResult { lineIndex: number; denom: number }

type AcuityPhase =
  | { stage: 'intro'; runIndex: 0 | 1 }
  | { stage: 'testing'; runIndex: 0 | 1; rowIndex: number; selections: string[] }
  | { stage: 'between' }
  | { stage: 'done'; run0: AcuityRunResult; run1: AcuityRunResult }

function TestLetterAcuity({
  correctionFirst,
  onComplete,
  onExit,
}: {
  correctionFirst: boolean
  onComplete: (result: TestResult) => void
  onExit: () => void
}) {
  const correctionEnabled = usePrescriptionStore(s => s.correctionEnabled)
  const toggleCorrection = usePrescriptionStore(s => s.toggleCorrection)

  const rowsRef = useRef([buildAcuityRows(), buildAcuityRows()])
  const [phase, setPhase] = useState<AcuityPhase>({ stage: 'intro', runIndex: 0 })
  const [run0Result, setRun0Result] = useState<AcuityRunResult | null>(null)

  // Desired correction state for each run
  const correctionForRun = (ri: 0 | 1) => ri === 0 ? correctionFirst : !correctionFirst

  const ensureCorrection = useCallback((desired: boolean) => {
    if (correctionEnabled !== desired) toggleCorrection()
  }, [correctionEnabled, toggleCorrection])

  useEffect(() => {
    if (phase.stage === 'intro' || phase.stage === 'testing') {
      const ri = phase.stage === 'intro' ? phase.runIndex : (phase as { runIndex: 0 | 1 }).runIndex
      ensureCorrection(correctionForRun(ri as 0 | 1))
    }
  }, [phase.stage])

  function startRun(ri: 0 | 1) {
    setPhase({ stage: 'testing', runIndex: ri, rowIndex: 0, selections: [] })
  }

  function toggleLetter(l: string) {
    if (phase.stage !== 'testing') return
    const sel = phase.selections.includes(l)
      ? phase.selections.filter(x => x !== l)
      : [...phase.selections, l]
    setPhase({ ...phase, selections: sel })
  }

  function advanceLine(passed: boolean) {
    if (phase.stage !== 'testing') return
    const { runIndex, rowIndex, selections: _s } = phase
    const rows = rowsRef.current[runIndex]

    // Score the current row
    const row = rows[rowIndex]
    const correct = phase.selections.filter(l => row.letters.includes(l)).length
    const rowPassed = row.letters.length > 0 && correct / row.letters.length >= 0.5
    const lastPassedIndex = passed || rowPassed ? rowIndex : (rowIndex - 1)

    if (rowIndex >= rows.length - 1 || (!rowPassed && !passed)) {
      // Run complete — record the highest passing line index
      const resultLineIndex = Math.max(0, lastPassedIndex)
      const result: AcuityRunResult = {
        lineIndex: resultLineIndex,
        denom: rows[resultLineIndex].denom,
      }
      if (runIndex === 0) {
        setRun0Result(result)
        setPhase({ stage: 'between' })
      } else {
        if (run0Result) {
          finishTest(run0Result, result)
        }
      }
    } else {
      setPhase({ ...phase, rowIndex: rowIndex + 1, selections: [] })
    }
  }

  function finishTest(r0: AcuityRunResult, r1: AcuityRunResult) {
    // Map "correctionFirst" to which result is "corrected" vs "uncorrected"
    const corrResult = correctionFirst ? r0 : r1
    const uncorrResult = correctionFirst ? r1 : r0
    // Higher lineIndex = better vision (index 6 = 20/20)
    const corrScore = (corrResult.lineIndex / (ROWS.length - 1)) * 100
    const uncorrScore = (uncorrResult.lineIndex / (ROWS.length - 1)) * 100
    const improvementPct = uncorrScore > 0 ? ((corrScore - uncorrScore) / uncorrScore) * 100 : 0
    onComplete({
      correctedScore: corrScore,
      uncorrectedScore: uncorrScore,
      improvementPct,
      correctedLabel: `20/${corrResult.denom}`,
      uncorrectedLabel: `20/${uncorrResult.denom}`,
      completedAt: new Date(),
    })
    setPhase({ stage: 'done', run0: r0, run1: r1 })
  }

  // ── Intro screen ──────────────────────────────────────────────────────────
  if (phase.stage === 'intro') {
    const withCorrection = correctionForRun(phase.runIndex)
    return (
      <FullscreenOverlay onExit={onExit}>
        <div className="flex flex-col items-center justify-center gap-6 flex-1 px-12 text-center">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            <EyeIcon size={24} />
          </div>
          <h2 className="text-heading-xl text-text-primary">
            {phase.runIndex === 0 ? 'Letter Acuity Test' : 'Second run'}
          </h2>
          <p className="text-body-sm text-text-secondary max-w-[340px]">
            {withCorrection
              ? 'Correction is ON for this run. Read each line as far as you can.'
              : 'Correction is OFF for this run. Read each line as far as you can.'}
          </p>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-chip bg-bg-elevated border border-border-subtle">
            <span className="w-2 h-2 rounded-full" style={{ background: withCorrection ? '#34D399' : '#4E6B8F' }} />
            <span className="text-caption text-text-secondary font-mono">
              Correction {withCorrection ? 'ON' : 'OFF'}
            </span>
          </div>
          <button
            onClick={() => startRun(phase.runIndex)}
            className="h-9 px-6 rounded-btn text-body-sm font-semibold text-white border-none cursor-pointer outline-none shadow-glow-brand"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            Start →
          </button>
        </div>
      </FullscreenOverlay>
    )
  }

  // ── Between runs ──────────────────────────────────────────────────────────
  if (phase.stage === 'between') {
    return (
      <FullscreenOverlay onExit={onExit}>
        <div className="flex flex-col items-center justify-center gap-6 flex-1 px-12 text-center">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center border-2 border-color-success"
            style={{ background: 'rgba(52,211,153,0.08)' }}
          >
            <span className="text-color-success font-bold" style={{ fontSize: 22 }}>✓</span>
          </div>
          <h2 className="text-heading-xl text-text-primary">Run 1 complete</h2>
          <p className="text-body-sm text-text-secondary max-w-[300px]">
            Now we'll run the test {correctionFirst ? 'without' : 'with'} correction. Get ready.
          </p>
          <button
            onClick={() => startRun(1)}
            className="h-9 px-6 rounded-btn text-body-sm font-semibold text-white border-none cursor-pointer outline-none shadow-glow-brand"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            Start run 2 →
          </button>
        </div>
      </FullscreenOverlay>
    )
  }

  // ── Done ──────────────────────────────────────────────────────────────────
  if (phase.stage === 'done') return null

  // ── Active test ───────────────────────────────────────────────────────────
  const { runIndex, rowIndex } = phase as { stage: 'testing'; runIndex: 0|1; rowIndex: number; selections: string[] }
  const rows = rowsRef.current[runIndex]
  const currentRow = rows[rowIndex]
  const withCorrection = correctionForRun(runIndex)

  return (
    <FullscreenOverlay onExit={onExit}>
      {/* Correction badge */}
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-chip bg-bg-elevated border border-border-subtle self-start mx-auto mt-2">
        <span className="w-2 h-2 rounded-full" style={{ background: withCorrection ? '#34D399' : '#4E6B8F' }} />
        <span className="text-caption font-mono text-text-secondary">
          Correction {withCorrection ? 'ON' : 'OFF'} · Run {runIndex + 1}/2
        </span>
      </div>

      {/* Chart — all rows, active highlighted */}
      <div className="flex-1 flex flex-col w-full max-w-[500px] mx-auto overflow-hidden" style={{ background: '#000' }}>
        {rows.map((row, i) => {
          const isActive = i === rowIndex
          const sz = Math.max(12, (row.denom / 20) * 8.73 * 3.8)
          return (
            <div
              key={row.acuity}
              className="flex-1 flex items-center justify-center relative min-h-0 overflow-hidden"
            >
              {isActive && (
                <div
                  className="absolute left-0 top-0 bottom-0"
                  style={{ width: 2, background: 'linear-gradient(to bottom,#7B5CF0,#4B8AF0)' }}
                />
              )}
              <span
                className="select-none font-primary font-bold whitespace-nowrap"
                style={{
                  fontSize: sz,
                  letterSpacing: sz * 0.8,
                  lineHeight: 1,
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.3)',
                }}
              >
                {row.letters.join('')}
              </span>
            </div>
          )
        })}
      </div>

      {/* Letter buttons */}
      <div className="flex flex-col gap-3 pb-6 items-center">
        <p className="text-body-sm text-text-tertiary">Select letters you can read on the highlighted line</p>
        <div className="flex flex-col gap-2">
          {[SLOAN.slice(0, 5), SLOAN.slice(5)] as const}
          {[SLOAN.slice(0,5), SLOAN.slice(5)].map((row, ri) => (
            <div key={ri} className="flex gap-2">
              {row.map(l => {
                const sel = (phase as { selections: string[] }).selections.includes(l)
                return (
                  <button
                    key={l}
                    onClick={() => toggleLetter(l)}
                    className={`w-14 h-12 rounded-btn border text-heading-sm transition-all duration-100 cursor-pointer outline-none ${
                      sel
                        ? 'text-white border-transparent shadow-glow-brand'
                        : 'bg-bg-elevated border-border-subtle text-text-primary hover:bg-bg-overlay hover:border-border-default'
                    }`}
                    style={sel ? { background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' } : undefined}
                  >
                    {l}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-1">
          <button
            onClick={() => advanceLine(false)}
            className="h-9 px-5 rounded-btn text-body-sm font-medium text-text-secondary bg-bg-elevated border border-border-subtle cursor-pointer outline-none hover:bg-bg-overlay transition-all"
            disabled={rowIndex === 0}
          >
            Can't see this line
          </button>
          <button
            onClick={() => advanceLine(true)}
            className="h-9 px-5 rounded-btn text-body-sm font-medium text-white border-none cursor-pointer outline-none shadow-glow-brand"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            {rowIndex >= rows.length - 1 ? 'Finish →' : 'Next line →'}
          </button>
        </div>
      </div>
    </FullscreenOverlay>
  )
}

// ── TEST 2 — CONTRAST SENSITIVITY ─────────────────────────────────────────────

const FREQUENCIES = [2, 4, 8] as const // cycles per degree (cpd)
const TRIALS_PER_FREQ = 2
const ALL_TRIALS = FREQUENCIES.flatMap(f => Array(TRIALS_PER_FREQ).fill(f) as number[])

function drawGaborPatch(canvas: HTMLCanvasElement, frequencyCpd: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { width: W, height: H } = canvas
  const cx = W / 2, cy = H / 2
  const sigma = W * 0.22
  const pixelsPerCycle = W / (frequencyCpd * 2)
  const imageData = ctx.createImageData(W, H)

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = x - cx, dy = y - cy
      const r2 = dx * dx + dy * dy
      const gaussian = Math.exp(-r2 / (2 * sigma * sigma))
      const inCircle = Math.sqrt(r2) < W * 0.45
      const grating = inCircle
        ? Math.sin((2 * Math.PI * dx) / pixelsPerCycle)
        : 0
      const value = (gaussian * grating + 1) * 0.5
      const gray = Math.round(value * 255)
      const i = (y * W + x) * 4
      imageData.data[i] = gray
      imageData.data[i + 1] = gray
      imageData.data[i + 2] = gray
      imageData.data[i + 3] = inCircle ? 255 : 0
    }
  }
  ctx.putImageData(imageData, 0, 0)
}

function TestContrastSensitivity({
  correctionFirst,
  onComplete,
  onExit,
}: {
  correctionFirst: boolean
  onComplete: (result: TestResult) => void
  onExit: () => void
}) {
  const correctionEnabled = usePrescriptionStore(s => s.correctionEnabled)
  const toggleCorrection = usePrescriptionStore(s => s.toggleCorrection)

  // Each trial: correction state × frequency
  // Phase: show both patches side-by-side, user picks which is clearer
  type TrialResponse = 'correction' | 'no-correction' | 'same'
  const trialsRef = useRef(shuffle(ALL_TRIALS))
  const [trialIndex, setTrialIndex] = useState(0)
  const [responses, setResponses] = useState<TrialResponse[]>([])
  const [introPhase, setIntroPhase] = useState<'intro-1' | 'intro-2' | 'testing'>('intro-1')
  const [correctionOn, setCorrectionOn] = useState(correctionFirst)

  const canvasOnRef = useRef<HTMLCanvasElement>(null)
  const canvasOffRef = useRef<HTMLCanvasElement>(null)

  const freq = trialsRef.current[trialIndex] ?? 4

  useEffect(() => {
    if (introPhase !== 'testing') return
    if (canvasOnRef.current) drawGaborPatch(canvasOnRef.current, freq)
    if (canvasOffRef.current) drawGaborPatch(canvasOffRef.current, freq)
  }, [freq, introPhase, trialIndex])

  // Toggle correction between patches: first show with correction, then without
  useEffect(() => {
    if (introPhase === 'testing' && correctionEnabled !== correctionOn) toggleCorrection()
  }, [correctionOn, introPhase])

  function respond(choice: TrialResponse) {
    const newResponses = [...responses, choice]
    setResponses(newResponses)

    const nextIndex = trialIndex + 1
    if (nextIndex >= trialsRef.current.length) {
      finishTest(newResponses)
    } else {
      setTrialIndex(nextIndex)
      setCorrectionOn(correctionFirst)
    }
  }

  function finishTest(allResponses: TrialResponse[]) {
    const preferred = allResponses.filter(r => r === 'correction').length
    const notPreferred = allResponses.filter(r => r === 'no-correction').length
    const total = allResponses.length
    const corrScore = (preferred / total) * 100
    const uncorrScore = (notPreferred / total) * 100
    const improvementPct = uncorrScore > 0 ? ((corrScore - uncorrScore) / uncorrScore) * 100 : 0
    onComplete({
      correctedScore: corrScore,
      uncorrectedScore: uncorrScore,
      improvementPct,
      correctedLabel: `${preferred}/${total} preferred`,
      uncorrectedLabel: `${notPreferred}/${total} preferred`,
      completedAt: new Date(),
    })
  }

  if (introPhase === 'intro-1') {
    return (
      <FullscreenOverlay onExit={onExit}>
        <div className="flex flex-col items-center justify-center gap-6 flex-1 px-12 text-center">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            <GridIcon size={24} />
          </div>
          <h2 className="text-heading-xl text-text-primary">Contrast Sensitivity Test</h2>
          <p className="text-body-sm text-text-secondary max-w-[360px]">
            You'll see {ALL_TRIALS.length} pairs of striped patterns. Each time, tell us which
            looks clearer — the left (correction ON) or right (correction OFF), or if there's no
            difference.
          </p>
          <button
            onClick={() => setIntroPhase('testing')}
            className="h-9 px-6 rounded-btn text-body-sm font-semibold text-white border-none cursor-pointer outline-none shadow-glow-brand"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            Start →
          </button>
        </div>
      </FullscreenOverlay>
    )
  }

  return (
    <FullscreenOverlay onExit={onExit}>
      <div className="flex flex-col items-center gap-6 flex-1 pt-6 pb-8">
        {/* Progress */}
        <div className="flex items-center gap-2">
          <div
            className="h-1.5 rounded-full overflow-hidden bg-bg-elevated"
            style={{ width: 200 }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${((trialIndex) / ALL_TRIALS.length) * 100}%`,
                background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <span className="text-caption font-mono text-text-tertiary">{trialIndex + 1}/{ALL_TRIALS.length}</span>
        </div>

        <p className="text-body-sm text-text-secondary">
          {freq} cpd pattern — which side looks clearer?
        </p>

        {/* Side-by-side patches */}
        <div className="flex items-center gap-10">
          <div className="flex flex-col items-center gap-2">
            <canvas
              ref={canvasOnRef}
              width={160} height={160}
              className="rounded-full"
              style={{ background: '#000' }}
            />
            <span className="text-caption text-text-tertiary font-mono">Correction ON</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <canvas
              ref={canvasOffRef}
              width={160} height={160}
              className="rounded-full"
              style={{ background: '#000' }}
            />
            <span className="text-caption text-text-tertiary font-mono">Correction OFF</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => respond('correction')}
            className="h-9 px-4 rounded-btn text-body-sm font-medium text-text-primary bg-bg-elevated border border-border-default cursor-pointer outline-none transition-all hover:border-border-brand"
          >
            Left clearer
          </button>
          <button
            onClick={() => respond('same')}
            className="h-9 px-4 rounded-btn text-body-sm font-medium text-text-secondary bg-transparent border border-border-subtle cursor-pointer outline-none transition-all hover:border-border-default"
          >
            Same
          </button>
          <button
            onClick={() => respond('no-correction')}
            className="h-9 px-4 rounded-btn text-body-sm font-medium text-text-primary bg-bg-elevated border border-border-default cursor-pointer outline-none transition-all hover:border-border-brand"
          >
            Right clearer
          </button>
        </div>
      </div>
    </FullscreenOverlay>
  )
}

// ── TEST 3 — READING SPEED ────────────────────────────────────────────────────

const SENTENCES = [
  'The quick cat jumped over the low fence.',
  'She found the book on the top shelf.',
  'Blue skies filled the morning with light.',
  'He left the key under the door mat.',
  'The children ran home before the rain came.',
  'Fresh bread cooled on the kitchen shelf.',
  'Stars lit the sky when the sun went down.',
  'A small bird sang from the oak branch.',
  'They watched the tide come in at dusk.',
  'The old clock on the wall chimed once.',
]

type ReadingPhase =
  | { stage: 'intro'; runIndex: 0 | 1 }
  | { stage: 'running'; runIndex: 0 | 1; sentenceIndex: number; wordIndex: number; wordStart: number; wordTimes: number[] }
  | { stage: 'between'; run0Wpm: number }
  | { stage: 'done' }

const ALL_WORDS = SENTENCES.flatMap(s => s.split(' '))
const MIN_WORD_DISPLAY_MS = 250

function TestReadingSpeed({
  correctionFirst,
  onComplete,
  onExit,
}: {
  correctionFirst: boolean
  onComplete: (result: TestResult) => void
  onExit: () => void
}) {
  const correctionEnabled = usePrescriptionStore(s => s.correctionEnabled)
  const toggleCorrection = usePrescriptionStore(s => s.toggleCorrection)
  const [phase, setPhase] = useState<ReadingPhase>({ stage: 'intro', runIndex: 0 })
  const lastWordTimeRef = useRef(0)

  const correctionForRun = (ri: 0 | 1) => ri === 0 ? correctionFirst : !correctionFirst

  useEffect(() => {
    if (phase.stage === 'intro' || phase.stage === 'running') {
      const ri = phase.stage === 'intro' ? phase.runIndex : (phase as { runIndex: 0 | 1 }).runIndex
      const desired = correctionForRun(ri)
      if (correctionEnabled !== desired) toggleCorrection()
    }
  }, [phase.stage])

  function startRun(ri: 0 | 1) {
    lastWordTimeRef.current = performance.now()
    setPhase({ stage: 'running', runIndex: ri, sentenceIndex: 0, wordIndex: 0, wordStart: performance.now(), wordTimes: [] })
  }

  function handleSpace() {
    if (phase.stage !== 'running') return
    const now = performance.now()
    const elapsed = now - phase.wordStart
    if (elapsed < MIN_WORD_DISPLAY_MS) return // enforce minimum display time

    const { runIndex, wordIndex, wordTimes } = phase
    const newTimes = [...wordTimes, elapsed]
    const nextIndex = wordIndex + 1

    if (nextIndex >= ALL_WORDS.length) {
      // Run complete
      const totalMs = newTimes.reduce((a, b) => a + b, 0)
      const wpm = Math.round((ALL_WORDS.length / totalMs) * 60000)
      if (runIndex === 0) {
        setPhase({ stage: 'between', run0Wpm: wpm })
      } else {
        if (phase.stage === 'running') {
          finishTest(wpm, runIndex)
        }
      }
    } else {
      setPhase({ ...phase, wordIndex: nextIndex, wordStart: now, wordTimes: newTimes })
    }
  }

  // We need to capture the run0Wpm through a ref to use in finishTest after state transition
  const run0WpmRef = useRef(0)
  function finishTest(run1Wpm: number, _ri: 0 | 1) {
    const corrWpm = correctionFirst ? run0WpmRef.current : run1Wpm
    const uncorrWpm = correctionFirst ? run1Wpm : run0WpmRef.current
    const maxWpm = 600
    const corrScore = Math.min((corrWpm / maxWpm) * 100, 100)
    const uncorrScore = Math.min((uncorrWpm / maxWpm) * 100, 100)
    const improvementPct = uncorrWpm > 0 ? ((corrWpm - uncorrWpm) / uncorrWpm) * 100 : 0
    onComplete({
      correctedScore: corrScore,
      uncorrectedScore: uncorrScore,
      improvementPct,
      correctedLabel: `${corrWpm} wpm corrected`,
      uncorrectedLabel: `${uncorrWpm} wpm uncorrected`,
      completedAt: new Date(),
    })
    setPhase({ stage: 'done' })
  }

  // Space key listener
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.code === 'Space' && phase.stage === 'running') {
        e.preventDefault()
        handleSpace()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase])

  if (phase.stage === 'intro') {
    const withCorrForRun = correctionForRun(phase.runIndex)
    return (
      <FullscreenOverlay onExit={onExit}>
        <div className="flex flex-col items-center justify-center gap-6 flex-1 px-12 text-center">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            <TypeIcon size={24} />
          </div>
          <h2 className="text-heading-xl text-text-primary">
            {phase.runIndex === 0 ? 'Reading Speed Test' : 'Run 2'}
          </h2>
          <p className="text-body-sm text-text-secondary max-w-[360px]">
            Words will appear one at a time. Press{' '}
            <kbd className="font-mono text-text-primary bg-bg-elevated border border-border-subtle px-1.5 py-0.5 rounded-badge">Space</kbd>
            {' '}when you've read each word. Correction will be{' '}
            <strong className="text-text-primary">{withCorrForRun ? 'ON' : 'OFF'}</strong>.
          </p>
          <button
            onClick={() => startRun(phase.runIndex)}
            className="h-9 px-6 rounded-btn text-body-sm font-semibold text-white border-none cursor-pointer outline-none shadow-glow-brand"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            Start →
          </button>
        </div>
      </FullscreenOverlay>
    )
  }

  if (phase.stage === 'between') {
    run0WpmRef.current = phase.run0Wpm
    const withCorrForRun2 = correctionForRun(1)
    return (
      <FullscreenOverlay onExit={onExit}>
        <div className="flex flex-col items-center justify-center gap-6 flex-1 px-12 text-center">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center border-2 border-color-success"
            style={{ background: 'rgba(52,211,153,0.08)' }}
          >
            <span className="text-color-success font-bold" style={{ fontSize: 22 }}>✓</span>
          </div>
          <h2 className="text-heading-xl text-text-primary">Run 1 complete</h2>
          <div className="font-mono text-text-primary text-readout">{phase.run0Wpm}</div>
          <p className="text-body-sm text-text-tertiary -mt-3">wpm</p>
          <p className="text-body-sm text-text-secondary max-w-[300px]">
            Now we'll run the test with correction {withCorrForRun2 ? 'ON' : 'OFF'}.
          </p>
          <button
            onClick={() => startRun(1)}
            className="h-9 px-6 rounded-btn text-body-sm font-semibold text-white border-none cursor-pointer outline-none shadow-glow-brand"
            style={{ background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)' }}
          >
            Start run 2 →
          </button>
        </div>
      </FullscreenOverlay>
    )
  }

  if (phase.stage === 'done') return null

  // Active RSVP
  const { wordIndex, runIndex } = phase as { stage: 'running'; runIndex: 0|1; wordIndex: number; wordStart: number; wordTimes: number[] }
  const currentWord = ALL_WORDS[wordIndex]
  const progressPct = (wordIndex / ALL_WORDS.length) * 100
  const withCorr = correctionForRun(runIndex)

  return (
    <FullscreenOverlay onExit={onExit}>
      <div className="flex flex-col items-center justify-between flex-1 py-10 px-8">
        {/* Progress + correction indicator */}
        <div className="flex flex-col items-center gap-3 w-full max-w-[400px]">
          <div className="flex items-center justify-between w-full">
            <span className="text-caption font-mono text-text-tertiary">
              Word {wordIndex + 1} / {ALL_WORDS.length}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: withCorr ? '#34D399' : '#4E6B8F' }} />
              <span className="text-caption font-mono text-text-tertiary">
                Correction {withCorr ? 'ON' : 'OFF'}
              </span>
            </div>
          </div>
          <div className="w-full h-1 rounded-full bg-bg-elevated overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${progressPct}%`,
                background: 'linear-gradient(135deg,#7B5CF0 0%,#4B8AF0 100%)',
              }}
            />
          </div>
        </div>

        {/* RSVP word */}
        <div className="flex-1 flex items-center justify-center">
          <span
            className="font-primary font-semibold text-text-primary text-center select-none"
            style={{ fontSize: 48, letterSpacing: '-0.01em', lineHeight: 1.15 }}
          >
            {currentWord}
          </span>
        </div>

        {/* Space hint */}
        <button
          onClick={handleSpace}
          className="h-12 px-8 rounded-btn text-body-sm font-medium text-text-secondary bg-bg-elevated border border-border-default cursor-pointer outline-none transition-all hover:border-border-brand hover:text-text-primary"
        >
          Press <kbd className="font-mono">Space</kbd> when read
        </button>
      </div>
    </FullscreenOverlay>
  )
}

// ── Fullscreen test overlay wrapper ──────────────────────────────────────────

function FullscreenOverlay({ children, onExit }: { children: React.ReactNode; onExit: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-bg-primary"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Top bar */}
      <header className="h-12 flex-shrink-0 flex items-center justify-between px-8 border-b border-border-subtle bg-bg-base">
        <span className="text-caption text-text-tertiary">refract · validation</span>
        <button
          onClick={onExit}
          className="text-caption text-text-tertiary bg-transparent border-none cursor-pointer outline-none hover:text-text-secondary transition-colors"
        >
          Exit test
        </button>
      </header>
      <div className="flex-1 flex flex-col overflow-hidden">
        {children}
      </div>
    </div>
  )
}

// ── Export helpers ────────────────────────────────────────────────────────────

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

async function exportJSON(results: Partial<Record<TestId, TestResult>>, prescription: unknown) {
  const data: ValidationResults = {
    tests: results,
    prescription: prescription as ReturnType<typeof usePrescriptionStore.getState>['prescription'],
    os: window.electronAPI?.platform ?? 'unknown',
    date: new Date().toISOString(),
  }
  if (window.electronAPI?.exportValidationResults) {
    await window.electronAPI.exportValidationResults(data)
  } else {
    // Fallback for dev: download via blob
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'refract-validation.json'
    a.click()
    URL.revokeObjectURL(url)
  }
}

// ── Main component ────────────────────────────────────────────────────────────

const TEST_META = {
  letter: {
    icon: <EyeIcon size={20} />,
    title: 'Letter acuity comparison',
    description: 'Snellen chart with correction ON and OFF — measures line improvement.',
  },
  contrast: {
    icon: <GridIcon size={20} />,
    title: 'Contrast sensitivity',
    description: 'Gabor patch patterns — measures spatial frequency threshold improvement.',
  },
  reading: {
    icon: <TypeIcon size={20} />,
    title: 'Reading speed',
    description: 'RSVP word presentation — measures words per minute improvement.',
  },
} as const

export function ValidationTest() {
  const correctionEnabled = usePrescriptionStore(s => s.correctionEnabled)
  const toggleCorrection = usePrescriptionStore(s => s.toggleCorrection)
  const prescription = usePrescriptionStore(s => s.prescription)

  const [activeTest, setActiveTest] = useState<TestId | null>(null)
  const [results, setResults] = useState<Partial<Record<TestId, TestResult>>>({})

  // Randomise correction order once per test session
  const correctionFirstRef = useRef(Math.random() > 0.5)

  const hasResults = Object.keys(results).length > 0

  function recordResult(id: TestId, result: TestResult) {
    setResults(prev => ({ ...prev, [id]: result }))
    setActiveTest(null)
  }

  function statusBadge(id: TestId) {
    const r = results[id]
    if (!r) return <Badge variant="neutral">Not started</Badge>
    return <Badge variant="success">Completed {formatDate(r.completedAt)}</Badge>
  }

  function testAction(id: TestId) {
    const r = results[id]
    if (!r) {
      return <BtnSecondary onClick={() => setActiveTest(id)}>Start →</BtnSecondary>
    }
    return <BtnGhost onClick={() => setActiveTest(id)}>Re-run</BtnGhost>
  }

  const readingExtra = results.reading ? (
    <>
      <span className="text-caption font-mono text-color-success bg-[rgba(52,211,153,0.10)] border border-[rgba(52,211,153,0.2)] px-2 py-0.5 rounded-chip">
        {results.reading.correctedLabel}
      </span>
      <span className="text-caption font-mono text-text-secondary bg-bg-elevated border border-border-subtle px-2 py-0.5 rounded-chip">
        {results.reading.uncorrectedLabel}
      </span>
    </>
  ) : undefined

  return (
    <div className="flex flex-col h-full overflow-auto" style={{ padding: '24px 32px' }}>

      {/* Page header */}
      <div className="flex items-center justify-between">
        <h1 className="text-heading-xl text-text-primary">Validate accuracy</h1>
        <div className="flex items-center gap-3 px-4 py-2 bg-bg-elevated border border-border-subtle rounded-card">
          <span className="text-body-sm text-text-secondary">
            Correction {correctionEnabled ? 'ON' : 'OFF'}
          </span>
          <Toggle on={correctionEnabled} onChange={toggleCorrection} />
        </div>
      </div>

      <p className="text-body-sm text-text-secondary mt-3 mb-10">
        Run all three tests to measure how much Refract is helping.
      </p>

      {/* Test rows */}
      <div>
        {(['letter', 'contrast', 'reading'] as TestId[]).map(id => (
          <TestRow
            key={id}
            icon={TEST_META[id].icon}
            title={TEST_META[id].title}
            description={TEST_META[id].description}
            status={statusBadge(id)}
            action={testAction(id)}
            extra={id === 'reading' ? readingExtra : undefined}
          />
        ))}
      </div>

      {/* Results section — visible after ≥1 test complete */}
      {hasResults && (
        <div className="mt-12">
          <p className="text-label text-text-tertiary uppercase tracking-widest mb-4">Results</p>

          <ResultsChart results={results} />

          {/* Export row */}
          <div className="flex items-center justify-end gap-2 mt-6">
            <BtnGhost onClick={() => exportJSON(results, prescription)}>Export JSON</BtnGhost>
            <BtnGhost onClick={() => window.print()}>Print</BtnGhost>
          </div>
        </div>
      )}

      {/* Active test overlay */}
      {activeTest === 'letter' && (
        <TestLetterAcuity
          correctionFirst={correctionFirstRef.current}
          onComplete={r => recordResult('letter', r)}
          onExit={() => setActiveTest(null)}
        />
      )}
      {activeTest === 'contrast' && (
        <TestContrastSensitivity
          correctionFirst={correctionFirstRef.current}
          onComplete={r => recordResult('contrast', r)}
          onExit={() => setActiveTest(null)}
        />
      )}
      {activeTest === 'reading' && (
        <TestReadingSpeed
          correctionFirst={correctionFirstRef.current}
          onComplete={r => recordResult('reading', r)}
          onExit={() => setActiveTest(null)}
        />
      )}
    </div>
  )
}

export default ValidationTest

// ── Inline icons ──────────────────────────────────────────────────────────────

function EyeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function GridIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
    </svg>
  )
}

function TypeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 7 4 4 20 4 20 7" />
      <line x1="9" y1="20" x2="15" y2="20" />
      <line x1="12" y1="4" x2="12" y2="20" />
    </svg>
  )
}
