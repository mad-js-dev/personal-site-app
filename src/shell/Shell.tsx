import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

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

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const hudRef = useRef<HTMLDivElement>(null)

  // bottom HUD is fixed; pages reserve its height via --hud-h
  useEffect(() => {
    const hud = hudRef.current
    if (!hud) return
    const set = () => document.documentElement.style.setProperty('--hud-h', `${hud.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(hud)
    return () => ro.disconnect()
  }, [])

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
          {MENU.map((m) => (
            <Link key={m.to} to={m.to} onClick={() => setOpen(false)}>
              <span><span className="mno">{m.no}</span>{m.label}</span>
              <span style={{ color: 'var(--acc)' }}>→</span>
            </Link>
          ))}
          <div className="mm-note">ED.01 / 2026 — ONE SINGLE SITE</div>
        </nav>
      )}

      {children}

      <div className="hud" ref={hudRef}>
        <div className="ticker"><div className="strip">{TICKER}</div></div>

        <div className="statusbar">
          <span>© 2026 BRAYSER BRYCE'R — ALL SYSTEMS NOMINAL</span>
          <div className="g">
            <a href="https://linkedin.com" target="_blank" rel="noreferrer">LINKEDIN</a>
            <a href="https://github.com" target="_blank" rel="noreferrer">GITHUB</a>
            <a href="https://x.com" target="_blank" rel="noreferrer">X</a>
            <span className="hide-m">PHOSPHOR P1</span>
            <span className="glow" style={{ color: 'var(--acc)' }}>13:37:00</span>
          </div>
        </div>
      </div>

      <div className="fx scanlines" />
      <div className="fx aperture" />
      <div className="fx roll" />
      <div className="fx flicker" />
      <div className="fx vignette" />
    </>
  )
}
