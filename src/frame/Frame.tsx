import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { frameTarget } from './target'

const MEDIA = '(min-width: 1280px)'

export const THEMES = [
  { id: 'frontline', label: 'FRONTLINE' },
  { id: 'sitecore', label: 'SITECORE' },
  { id: 'xenobiotic', label: 'XENOBIOTIC' },
  { id: 'brassworks', label: 'BRASSWORKS' },
  { id: 'grid', label: 'GRID' },
  { id: 'mach', label: 'MACH' },
  { id: 'imperial', label: 'IMPERIAL' },
] as const

type ThemeId = (typeof THEMES)[number]['id']
type Mode = 'dark' | 'light'

type FrameCtx = {
  framed: boolean
  screenEl: HTMLDivElement | null
  bezelEl: HTMLDivElement | null
  hudSlot: HTMLDivElement | null
  fxSlot: HTMLDivElement | null
  theme: ThemeId
  mode: Mode
  setTheme: (t: ThemeId) => void
  setMode: (m: Mode) => void
}
const Ctx = createContext<FrameCtx>({
  framed: false, screenEl: null, bezelEl: null, hudSlot: null, fxSlot: null,
  theme: 'frontline', mode: 'dark', setTheme: () => {}, setMode: () => {},
})
export const useFrame = () => useContext(Ctx)

/* the machine's left rail is the site menu — persistent across navigation */
const KEYS = [
  { to: '/', label: 'HOME', end: true },
  { to: '/blog', label: 'BLOG', end: false },
  { to: '/portfolio', label: 'PORTFOLIO', end: false },
  { to: '/cv', label: 'CV', end: false },
  { to: '/contact', label: 'CONTACT', end: false },
]

/** knob sweep: first position at -75°, last at +75° (7 positions → 25° steps) */
const knobAngle = (i: number) => -75 + (i * 150) / (THEMES.length - 1)

const load = <T,>(key: string, fallback: T, valid: (v: unknown) => boolean): T => {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null')
    return valid(v) ? (v as T) : fallback
  } catch {
    return fallback
  }
}

export function Frame({ children }: { children: ReactNode }) {
  const [framed, setFramed] = useState(() => window.matchMedia(MEDIA).matches)
  const [screenEl, setScreenEl] = useState<HTMLDivElement | null>(null)
  const [bezelEl, setBezelEl] = useState<HTMLDivElement | null>(null)
  const [hudSlot, setHudSlot] = useState<HTMLDivElement | null>(null)
  const [fxSlot, setFxSlot] = useState<HTMLDivElement | null>(null)
  const [theme, setThemeState] = useState<ThemeId>(() =>
    load<ThemeId>('ps.theme', 'frontline', (v) => THEMES.some((t) => t.id === v)),
  )
  const [mode, setModeState] = useState<Mode>(() =>
    load<Mode>('ps.mode', 'dark', (v) => v === 'dark' || v === 'light'),
  )
  const setTheme = (t: ThemeId) => {
    setThemeState(t)
    try {
      localStorage.setItem('ps.theme', JSON.stringify(t))
    } catch {
      /* private mode */
    }
  }
  const setMode = (m: Mode) => {
    setModeState(m)
    try {
      localStorage.setItem('ps.mode', JSON.stringify(m))
    } catch {
      /* private mode */
    }
  }

  useEffect(() => {
    const mq = window.matchMedia(MEDIA)
    const on = (e: MediaQueryListEvent) => setFramed(e.matches)
    setFramed(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // theme + mode live on <html> so the GLASS re-tokens in frameless mode too
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.classList.toggle('fr-light', mode === 'light')
  }, [theme, mode])

  // sync mutable targets for the glitch pipeline + root padding mode
  useEffect(() => {
    frameTarget.framed = framed
    frameTarget.screen = framed ? screenEl : null
    frameTarget.bezel = framed ? bezelEl : null
    document.documentElement.classList.toggle('fr-framed', framed)
    return () => {
      frameTarget.screen = null
      frameTarget.bezel = null
    }
  }, [framed, screenEl, bezelEl])

  const themeIdx = Math.max(0, THEMES.findIndex((t) => t.id === theme))
  const rotateKnob = (dir: 1 | -1) => {
    const next = Math.min(THEMES.length - 1, Math.max(0, themeIdx + dir))
    if (next !== themeIdx) setTheme(THEMES[next].id)
  }

  const ctx: FrameCtx = framed
    ? { framed: true, screenEl, bezelEl, hudSlot, fxSlot, theme, mode, setTheme, setMode }
    : { framed: false, screenEl, bezelEl: null, hudSlot: null, fxSlot: null, theme, mode, setTheme, setMode }

  if (!framed) {
    return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>
  }

  return (
    <Ctx.Provider value={ctx}>
      <div className="frame" data-theme={theme}>
        <div className="weather" aria-hidden="true" />

        <aside className="navrail" aria-label="site menu">
          <div className="nr-grip" aria-hidden="true" />
          <nav className="nr-keys">
            {KEYS.map((k) => (
              <NavLink
                key={k.to}
                to={k.to}
                end={k.end}
                className={({ isActive }) => 'nr-key' + (isActive ? ' on' : '')}
              >
                <span className="nr-led" aria-hidden="true" />
                <span className="nr-lbl">{k.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="nr-foot">
            <span className="engrave">ED.01 / 2026</span>
            <span className="seam" />
            <span className="engrave">NAV · MODULE A</span>
          </div>
        </aside>

        <div className="deck deck-top">
          <span className="grip" aria-hidden="true" />
          <span className="grip" aria-hidden="true" />
          <span className="dk-label">FRONTLINE WARPAC · CRT-01</span>
          <span className="dk-right engrave">ED.01 / 2026</span>
          <span className="bolt" aria-hidden="true" />
          <span className="bolt" aria-hidden="true" />
        </div>

        <div className="app-screen" ref={setScreenEl}>
          <div className="bezel" ref={setBezelEl}>
            {children}
            <div className="fxslot" ref={setFxSlot} aria-hidden="true" />
            <span className="screw tl" aria-hidden="true" />
            <span className="screw tr" aria-hidden="true" />
            <span className="screw bl" aria-hidden="true" />
            <span className="screw br" aria-hidden="true" />
          </div>
        </div>

        <div className="deck deck-bottom">
          <span className="engrave">SIDE A — CHASSIS CONTROL</span>
          <div className="hud-slot" ref={setHudSlot} />
        </div>

        {/* CONTROL RAIL — theme knob + light/dark switch */}
        <aside className="ctrlrail" aria-label="machine controls">
          <span className="ledrow">
            <span className="led" />
            <span className="led amberled" />
            <span className="led" />
          </span>
          <span className="seam" />
          <span className="engrave">ENGINEERING · THEME</span>

          <div
            className="knob"
            role="slider"
            tabIndex={0}
            aria-label="theme selector"
            aria-valuemin={0}
            aria-valuemax={THEMES.length - 1}
            aria-valuenow={themeIdx}
            aria-valuetext={THEMES[themeIdx].label}
            onWheel={(e) => rotateKnob(e.deltaY > 0 ? 1 : -1)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault()
                rotateKnob(1)
              }
              if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault()
                rotateKnob(-1)
              }
            }}
          >
            <span className="k-ring" aria-hidden="true">
              {THEMES.map((t, i) => (
                <button
                  key={t.id}
                  className={'k-tick' + (i === themeIdx ? ' on' : '')}
                  style={{ ['--a' as string]: `${knobAngle(i)}deg` }}
                  aria-label={`theme ${t.label}`}
                  onClick={() => setTheme(t.id)}
                />
              ))}
            </span>
            <span className="k-face" style={{ ['--rot' as string]: `${knobAngle(themeIdx)}deg` }}>
              <span className="k-pointer" aria-hidden="true" />
            </span>
          </div>
          <span className="knob-label">{THEMES[themeIdx].label}</span>

          <span className="seam" />

          <button
            className={'modeswitch' + (mode === 'light' ? ' light' : '')}
            role="switch"
            aria-checked={mode === 'light'}
            aria-label="screen light mode"
            onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
          >
            <span className="sw-side">DARK</span>
            <span className="sw-track" aria-hidden="true">
              <span className="sw-nub" />
            </span>
            <span className="sw-side">SIDE B</span>
          </button>

          <span className="seam" />
          <span className="engrave it-center">PHOSPHOR P1</span>
        </aside>
      </div>
    </Ctx.Provider>
  )
}
