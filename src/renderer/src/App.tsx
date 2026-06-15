import { useEffect } from 'react'
import { Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { Home } from '../pages/Home'
import { Exam } from '../pages/Exam'
import { PrescriptionEntry } from '../pages/PrescriptionEntry'
import { Settings } from '../pages/Settings'
import { Calibration } from '../pages/Calibration'
import { Help } from '../pages/Help'

// ── Design tokens (mirrored from design/_ds/.../tokens/colors.css) ───────────
const CSS_VARS = `
  :root {
    --bg-base:        #070B1E;
    --bg-primary:     #090D24;
    --bg-elevated:    #0F1635;
    --bg-overlay:     #162045;
    --border-subtle:  rgba(75, 94, 191, 0.18);
    --border-default: rgba(75, 138, 240, 0.28);
    --border-brand:   #4B8AF0;
    --text-primary:   #FFFFFF;
    --text-secondary: #8BADC8;
    --text-tertiary:  #4E6B8F;
    --text-disabled:  #2D4260;
    --color-interactive: #4B8AF0;
    --color-success:  #34D399;
    --font-mono: 'JetBrains Mono', 'Fira Code', monospace;
  }
`

// ── Sidebar nav ───────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { label: 'Home',            path: '/',            icon: HomeIcon    },
  { label: 'Eye Exam',        path: '/exam',         icon: ScanIcon    },
  { label: 'My Prescription', path: '/prescription', icon: FileIcon    },
  { label: 'Settings',        path: '/settings',     icon: GearIcon    },
  { label: 'Help',            path: '/help',         icon: HelpIcon    },
] as const

function Sidebar({ section }: { section: string }) {
  return (
    <aside style={{
      width: 232,
      flexShrink: 0,
      height: '100vh',
      background: 'var(--bg-base)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 0',
    }}>
      {/* Wordmark */}
      <div style={{ padding: '0 22px 32px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <LensIcon size={22} />
        <span style={{
          fontSize: 17,
          fontWeight: 700,
          color: 'var(--text-primary)',
          letterSpacing: '-0.02em',
        }}>
          refract
        </span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3, padding: '0 10px' }}>
        {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              padding: '11px 14px',
              borderRadius: 9,
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
              background: isActive ? 'rgba(75, 138, 240, 0.12)' : 'transparent',
              transition: 'background 0.12s ease, color 0.12s ease',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={17}
                  color={isActive ? 'var(--color-interactive)' : 'var(--text-tertiary)'}
                />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '16px 22px 0',
        borderTop: '1px solid var(--border-subtle)',
        marginTop: 8,
      }}>
        <span style={{ fontSize: 12, color: 'var(--text-disabled)', letterSpacing: '0.02em' }}>
          {section}
        </span>
      </div>
    </aside>
  )
}

// ── Window title sync ─────────────────────────────────────────────────────────

const PATH_TO_SECTION: Record<string, string> = {
  '/':            'Home',
  '/exam':        'Eye Exam',
  '/prescription': 'My Prescription',
  '/settings':    'Settings',
  '/calibration': 'Calibration',
  '/help':        'Help',
}

function useWindowTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    const key = Object.keys(PATH_TO_SECTION)
      .filter(k => k === '/' ? pathname === '/' : pathname.startsWith(k))
      .sort((a, b) => b.length - a.length)[0] ?? '/'
    const section = PATH_TO_SECTION[key] ?? 'Refract'
    document.title = `Refract — ${section}`
  }, [pathname])

  const key = Object.keys(PATH_TO_SECTION)
    .filter(k => k === '/' ? pathname === '/' : pathname.startsWith(k))
    .sort((a, b) => b.length - a.length)[0] ?? '/'
  return PATH_TO_SECTION[key] ?? ''
}

// ── App shell ─────────────────────────────────────────────────────────────────

function App(): JSX.Element {
  const section  = useWindowTitle()
  const { pathname } = useLocation()
  const isExam   = pathname.startsWith('/exam')

  return (
    <>
      <style>{CSS_VARS}</style>
      <div style={{
        display: 'flex',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background: 'var(--bg-primary)',
      }}>
        {/* Sidebar is hidden during the full-screen exam wizard */}
        {!isExam && <Sidebar section={section} />}

        <main style={{
          flex: 1,
          height: '100vh',
          overflow: 'auto',
          background: 'var(--bg-primary)',
        }}>
          <Routes>
            <Route path="/"               element={<Home />} />
            <Route path="/exam"           element={<Exam />} />
            <Route path="/exam/:step"     element={<Exam />} />
            <Route path="/prescription"   element={<PrescriptionEntry />} />
            <Route path="/settings"       element={<Settings />} />
            <Route path="/calibration"    element={<Calibration />} />
            <Route path="/help"           element={<Help />} />
          </Routes>
        </main>
      </div>
    </>
  )
}

export default App

// ── Inline SVG icons ──────────────────────────────────────────────────────────

function HomeIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
      <path d="M9 21V12h6v9" />
    </svg>
  )
}

function ScanIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
    </svg>
  )
}

function FileIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="16" y2="17" />
    </svg>
  )
}

function GearIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}

function HelpIcon({ size = 16, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2.5" />
    </svg>
  )
}

function LensIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="var(--color-interactive)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12c0-4 4-7 9-7s9 3 9 7-4 7-9 7-9-3-9-7z" />
      <circle cx="12" cy="12" r="2" fill="var(--color-interactive)" stroke="none" />
    </svg>
  )
}
