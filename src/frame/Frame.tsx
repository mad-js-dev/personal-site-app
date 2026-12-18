import { createContext, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { frameTarget } from './target'

const MEDIA = '(min-width: 1280px)'

type FrameCtx = {
  framed: boolean
  screenEl: HTMLDivElement | null
  bezelEl: HTMLDivElement | null
  hudSlot: HTMLDivElement | null
  fxSlot: HTMLDivElement | null
}
const Ctx = createContext<FrameCtx>({ framed: false, screenEl: null, bezelEl: null, hudSlot: null, fxSlot: null })
export const useFrame = () => useContext(Ctx)

/* the machine's left rail is the site menu — persistent across navigation */
const KEYS = [
  { to: '/', label: 'HOME', end: true },
  { to: '/blog', label: 'BLOG', end: false },
  { to: '/portfolio', label: 'PORTFOLIO', end: false },
  { to: '/cv', label: 'CV', end: false },
  { to: '/contact', label: 'CONTACT', end: false },
]

const OFF: FrameCtx = { framed: false, screenEl: null, bezelEl: null, hudSlot: null, fxSlot: null }

export function Frame({ children }: { children: ReactNode }) {
  const [framed, setFramed] = useState(() => window.matchMedia(MEDIA).matches)
  const [screenEl, setScreenEl] = useState<HTMLDivElement | null>(null)
  const [bezelEl, setBezelEl] = useState<HTMLDivElement | null>(null)
  const [hudSlot, setHudSlot] = useState<HTMLDivElement | null>(null)
  const [fxSlot, setFxSlot] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    const mq = window.matchMedia(MEDIA)
    const on = (e: MediaQueryListEvent) => setFramed(e.matches)
    setFramed(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // sync mutable targets for the glitch pipeline + root padding mode
  useEffect(() => {
    frameTarget.framed = framed
    frameTarget.screen = framed ? screenEl : null
    frameTarget.bezel = framed ? bezelEl : null
    document.documentElement.classList.toggle('fr-framed', framed)
    if (!framed) {
      document.documentElement.classList.remove('fr-framed')
    }
    return () => {
      if (!framed) {
        frameTarget.screen = null
        frameTarget.bezel = null
      }
    }
  }, [framed, screenEl, bezelEl])

  if (!framed) {
    return <Ctx.Provider value={OFF}>{children}</Ctx.Provider>
  }

  return (
    <Ctx.Provider value={{ framed: true, screenEl, bezelEl, hudSlot, fxSlot }}>
      <div className="frame" data-theme="frontline">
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

        <aside className="instrail" aria-hidden="true">
          <div className="ledrow">
            <span className="led" />
            <span className="led amberled" />
            <span className="led" />
          </div>
          <span className="seam" />
          <span className="engrave">PWR · SYNC · I/O</span>
          <div className="vents" />
          <span className="seam" />
          <div className="dial i-dial" />
          <span className="engrave it-center">GAIN</span>
          <span className="seam" />
          <span className="engrave it-center">PHOSPHOR P1</span>
        </aside>
      </div>
    </Ctx.Provider>
  )
}
