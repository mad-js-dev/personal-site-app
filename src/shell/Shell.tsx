import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { useFrame } from '../frame/Frame'

const TICKER = (
  <>
    <b>LOG</b> pantry-app rev4 shipped → portfolio <b>BLOG</b> "goldschmidt 101" in drafting <b>MMO-AI</b> WG-1 geology sweep committed <b>CV</b> latest build 2026-12-18{' '}
    <b>LOG</b> pantry-app rev4 shipped → portfolio <b>BLOG</b> "goldschmidt 101" in drafting <b>MMO-AI</b> WG-1 geology sweep committed <b>CV</b> latest build 2026-12-18{' '}
  </>
)

const MENU: Array<{ no: string; label: string; to: string }> = [
  { no: '[01]', label: 'blog.open()', to: '/blog' },
  { no: '[02]', label: 'portfolio.ls()', to: '/portfolio' },
  { no: '[03]', label: 'cat cv.pdf', to: '/cv' },
  { no: '[04]', label: 'mail --compose', to: '/contact' },
]

/* statusbar clock — utc-3, ticks every second */
function Clock() {
  const [t, setT] = useState(() => new Date())
  useEffect(() => {
    const i = setInterval(() => setT(new Date()), 1000)
    return () => clearInterval(i)
  }, [])
  const hms = new Date(t.getTime() - 3 * 3600_000).toISOString().slice(11, 19)
  return <span className="glow" style={{ color: 'var(--acc)' }}>{hms} · UTC-3</span>
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { framed, hudSlot, fxSlot } = useFrame()
  const location = useLocation()
  const hudRef = useRef<HTMLDivElement>(null)

  // frameless mode: HUD floats fixed; pages reserve its height via --hud-h
  useEffect(() => {
    if (framed) return
    const hud = hudRef.current
    if (!hud) return
    const set = () => document.documentElement.style.setProperty('--hud-h', `${hud.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(hud)
    return () => ro.disconnect()
  }, [framed])

  const hud = (
    <div className={'hud ' + (framed ? 'hud-inline' : 'hud-float')} ref={hudRef} data-hud-probe="">
      <div className="ticker"><div className="strip">{TICKER}</div></div>

      <div className="statusbar">
        <span>© 2026 BRAYSER BRYCE'R — ALL SYSTEMS NOMINAL</span>
        <div className="g">
          <a href="https://linkedin.com" target="_blank" rel="noreferrer">LINKEDIN</a>
          <a href="https://github.com" target="_blank" rel="noreferrer">GITHUB</a>
          <a href="https://x.com" target="_blank" rel="noreferrer">X</a>
          <span className="hide-m">PHOSPHOR P1</span>
          <Clock />
        </div>
      </div>
    </div>
  )

  const fx = (
    <div className={'fxlayer' + (framed ? '' : ' fxlayer-viewport')} aria-hidden="true">
      <div className="fx scanlines" />
      <div className="fx aperture" />
      <div className="fx roll" />
      <div className="fx flicker" />
      <div className="fx vignette" />
    </div>
  )

  return (
    <>
      <header className="top">
        <span><b>●</b>&nbsp; SESSION: brayser@life — UTC-3</span>
        <span className="mid">ED.01 / 2026</span>
        <span className="topright">
          <span className="live">STATUS: OPEN TO WORK</span>
          <button className="burger" aria-label="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span className="b" />
            <span className="b accline" />
            <span className="b" />
          </button>
        </span>
      </header>

      {open && (
        <nav className="mmenu open" aria-label="site menu">
          {MENU.map((m) => {
            const active = m.to !== '/' && location.pathname.startsWith(m.to)
            return (
              <Link key={m.to} to={m.to} onClick={() => setOpen(false)} className={active ? 'on' : undefined}>
                <span>
                  <span className="mno">{m.no}</span>
                  {m.label}
                  <span className="mm-on" aria-hidden="true"> ● HERE</span>
                </span>
                <span style={{ color: 'var(--acc)' }}>→</span>
              </Link>
            )
          })}
          <div className="mm-note">ED.01 / 2026 — ONE SINGLE SITE</div>
        </nav>
      )}

      {children}

      {framed && hudSlot ? createPortal(hud, hudSlot) : hud}
      {framed && fxSlot ? createPortal(fx, fxSlot) : fx}
    </>
  )
}
