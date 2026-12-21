import { useEffect, useRef, useState } from 'react'
import { Shell } from '../shell/Shell'
import { useEnter } from '../fx/view'
import { glitchSwap } from '../fx/glitch/pipeline'
import { FLAVORS } from '../fx/glitch/flavors'

type SectionId = 'intro' | 'blog' | 'portfolio' | 'cv' | 'contact'
type SectionDef = {
  no: string
  fn: string
  kicker: string
  line: string
  rows: Array<{ tag: string; text: string }>
  sync: string
}

const COMMANDS: Array<{ id: Exclude<SectionId, 'intro'>; no: string; fn: string; desc: string }> = [
  { id: 'blog', no: '01', fn: 'blog.open()', desc: 'devlog + articles — in public' },
  { id: 'portfolio', no: '02', fn: 'portfolio.ls()', desc: 'selected projects' },
  { id: 'cv', no: '03', fn: 'cat cv.pdf', desc: 'the centerpiece' },
  { id: 'contact', no: '04', fn: 'mail --compose', desc: 'direct line' },
]

const SECTIONS: Record<string, SectionDef> = {
  blog: {
    no: '01',
    fn: 'blog.open()',
    kicker: 'THE BLOG',
    line: 'Write in public, twice over: a devlog for the builds and LinkedIn-targeted articles for the network.',
    rows: [
      { tag: 'DEVLOG', text: 'mmo-ai · pantry-app · kanban-panel · storybook — progress logs' },
      { tag: 'ARTICLE', text: 'use cases + deep dives, hooked for LinkedIn' },
      { tag: 'MILESTONE', text: 'every portfolio push gets its post' },
    ],
    sync: 'BLOG.SYNC ███░░░ drafting — "goldschmidt 101"',
  },
  portfolio: {
    no: '02',
    fn: 'portfolio.ls()',
    kicker: 'THE PORTFOLIO',
    line: 'Selected projects, case by case — what shipped and why.',
    rows: [
      { tag: 'MMO-AI', text: 'contour-curve worlds · Godot · in progress' },
      { tag: 'PANTRY-APP', text: 'shipped rev4 — react' },
      { tag: 'KANBAN-PANEL', text: 'board core · react' },
    ],
    sync: 'PORTFOLIO.SYNC ████████░░ 87% — pantry-app rev4 shipped',
  },
  cv: {
    no: '03',
    fn: 'cat cv.pdf',
    kicker: 'THE CENTERPIECE',
    line: 'One page that carries everything — read it like a site, take it as a PDF.',
    rows: [
      { tag: 'READ', text: 'the digital experience, right here' },
      { tag: 'TAKE', text: 'print-ready export (ships with PG-4)' },
      { tag: 'PROOF', text: 'blog + portfolio are the living annex' },
    ],
    sync: 'CV.SYNC ██████████ 100% — compiled, ready to view',
  },
  contact: {
    no: '04',
    fn: 'mail --compose',
    kicker: 'THE DIRECT LINE',
    line: 'One form, no friction. Discussion happens on LinkedIn — the door stays open here.',
    rows: [
      { tag: 'FORM', text: 'name, mail, message — straight to him' },
      { tag: 'MAIL', text: 'the address, always' },
      { tag: 'SOCIAL', text: 'linkedin · github · x' },
    ],
    sync: 'MAIL.SYNC listening — ready for a message',
  },
}

export default function Home({ initialSection }: { initialSection?: Exclude<SectionId, 'intro'> }) {
  const [view, setView] = useState<Exclude<SectionId, 'intro'> | 'intro'>(initialSection ?? 'intro')
  const active = view !== 'intro' ? SECTIONS[view] : null

  /** View swap: glitch-out (per-section flavor) → commit → fade-in.
   *  Falls back to an immediate CSS fade when WebGL is unavailable. */
  const viewCur = useRef(view)
  viewCur.current = view
  const swapTo = async (next: Exclude<SectionId, 'intro'> | 'intro') => {
    if (next === viewCur.current) return
    const ok = await glitchSwap(() => setView(next), FLAVORS[next])
    if (!ok) setView(next)
  }

  const ref = useEnter<HTMLDivElement>((el, tl) => {
    tl.fromTo(el.querySelectorAll('.boot > div'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.3 }, 0)
      .fromTo(el.querySelector('.hero'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45 }, 0.12)
      .fromTo(el.querySelectorAll('.cmds .cmd'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.07 }, 0.28)
      .fromTo(el.querySelector('.sync'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.5)
  })


  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') void swapTo('intro')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const viewRef = useEnter<HTMLDivElement>(
    (el, tl) => {
      tl.fromTo(el.querySelector('.hero, .viewhead'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35 })
        .fromTo(el.querySelectorAll('.ex-row'), { opacity: 0, x: -8 }, { opacity: 1, x: 0, stagger: 0.055, duration: 0.3 }, 0.12)
    },
    [view],
  )

  return (
    <Shell>
      <main className="wmain" ref={ref}>
        <div className="viewcol" key={view} ref={viewRef}>
          <div className="wtop">
            {view === 'intro' ? (
              <div className="hero">
                <div className="big chroma">
                  $ whois — <span style={{ color: 'var(--bright)' }}>brais</span>
                  <span className="caret">▊</span>
                </div>
                <div className="role">
                  Software builder — games, systems, AI and web. One site where all of it lives:
                  CV in the center, portfolio around it, blog in public, contact for real.
                </div>
              </div>
            ) : (
              <div className="viewhead">
                <div className="big chroma">{SECTIONS[view].kicker}</div>
                <div className="role">{SECTIONS[view].line}</div>
                <div className="pathline mono">
                  <button
                    className="backlink"
                    onClick={() => void swapTo('intro')}
                    aria-label="back to intro"
                  >
                    <span className="backarr">←</span> cd ~
                  </button>
                  <span className="dim"> · /{view}</span>
                </div>
              </div>
            )}
          </div>

          <div className="wmid">
            {view !== 'intro' && (
              <div className="expanel">
                <div className="win-head ex-head">
                  <span>{`~/${SECTIONS[view].fn}`}</span>
                  <span className="acc">● ACTIVE</span>
                </div>
                <div className="ex-body">
                  <div className="ex-rows">
                    {SECTIONS[view].rows.map((r) => (
                      <div className="ex-row" key={r.tag}>
                        <span className="ex-tag">{r.tag}</span>
                        <span className="ex-text">{r.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="wdock">
          <div className="cmds">
            {COMMANDS.map((c) => {
              const sec = { blog: 'BLOG', portfolio: 'PORTFOLIO', cv: 'CV', contact: 'CONTACT' }[c.id]
              return (
                <button
                  className={'cmd' + (view === c.id ? ' active' : '')}
                  key={c.id}
                  onClick={() => void swapTo(view === c.id ? 'intro' : c.id)}
                >
                  <span className="no">{c.no}</span>
                  <span className="fn">{c.fn}</span>
                  <span className="sec">{sec}</span>
                  <span className="desc">{c.desc}</span>
                  <span className="arr">{view === c.id ? '←' : '→'}</span>
                </button>
              )
            })}
          </div>
          <div className="sync">
            {active ? (
              active.sync
            ) : (
              <>
                PORTFOLIO.SYNC{' '}
                <span className="bar">
                  ████████<span className="off">██</span>
                </span>{' '}
                87% — pantry-app rev4 shipped · mmo-ai next
              </>
            )}
          </div>
        </div>
      </main>
    </Shell>
  )
}
