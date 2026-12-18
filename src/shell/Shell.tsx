import type { ReactNode } from 'react'

const TICKER = (
  <>
    <b>LOG</b> pantry-app rev4 shipped → portfolio <b>BLOG</b> "goldschmidt 101" in drafting <b>MMO-AI</b> WG-1 geology sweep committed <b>CV</b> latest build 2026-12-18{' '}
    <b>LOG</b> pantry-app rev4 shipped → portfolio <b>BLOG</b> "goldschmidt 101" in drafting <b>MMO-AI</b> WG-1 geology sweep committed <b>CV</b> latest build 2026-12-18{' '}
  </>
)

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="top">
        <span><b>●</b>&nbsp; SESSION: brayser@life — UTC-3</span>
        <span>ED.01 / 2026</span>
        <span className="live">STATUS: OPEN TO WORK</span>
      </header>

      {children}

      <div className="ticker"><div className="strip">{TICKER}</div></div>

      <div className="statusbar">
        <span>© 2026 BRAYSER BRYCE'R — ALL SYSTEMS NOMINAL</span>
        <div className="g">
          <a href="https://linkedin.com" target="_blank" rel="noreferrer">LINKEDIN</a>
          <a href="https://github.com" target="_blank" rel="noreferrer">GITHUB</a>
          <a href="https://x.com" target="_blank" rel="noreferrer">X</a>
          <span>PHOSPHOR P1</span>
          <span className="glow" style={{ color: 'var(--acc)' }}>13:37:00</span>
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
