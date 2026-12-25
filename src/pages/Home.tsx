import { useEffect, useRef, useState } from 'react'
import Holo from '../frame/holo'
import { Shell } from '../shell/Shell'
import { useEnter } from '../fx/view'
import { glitchSwap } from '../fx/glitch/pipeline'
import { FLAVORS } from '../fx/glitch/flavors'
import { INTRO, HOME_SECTIONS, type SectionContent } from '../content/home'
import { playIntroTimeline } from '../frame/introTimeline'

type SectionId = 'intro' | 'blog' | 'portfolio' | 'cv' | 'contact'

const COMMANDS: Array<{ id: Exclude<SectionId, 'intro'>; no: string; fn: string; desc: string }> = [
  { id: 'blog', no: '01', fn: 'blog.open()', desc: 'devlog + articles — in public' },
  { id: 'portfolio', no: '02', fn: 'portfolio.ls()', desc: 'selected projects' },
  { id: 'cv', no: '03', fn: 'cat cv.pdf', desc: 'the centerpiece' },
  { id: 'contact', no: '04', fn: 'mail --compose', desc: 'direct line' },
]

/** content for the active subview, straight from src/content/home.ts */
function contentFor(view: Exclude<SectionId, 'intro'> | 'intro'): SectionContent {
  return view === 'intro' ? INTRO : HOME_SECTIONS[view]
}

export default function Home({ initialSection }: { initialSection?: Exclude<SectionId, 'intro'> }) {
  const [view, setView] = useState<Exclude<SectionId, 'intro'> | 'intro'>(initialSection ?? 'intro')
  const content = contentFor(view)

  /** View swap: glitch-out (per-section flavor) → commit → fade-in.
   *  Falls back to an immediate CSS fade when WebGL is unavailable. */
  const viewCur = useRef(view)
  viewCur.current = view
  const swapTo = async (next: Exclude<SectionId, 'intro'> | 'intro') => {
    if (next === viewCur.current) return
    const ok = await glitchSwap(() => setView(next), FLAVORS[next])
    if (!ok) setView(next)
  }

  /** Fit-to-glass: when the machine's screen is short, the whole content
   *  compresses (smaller heading, tighter cards) so the four buttons stay
   *  INSIDE the glass — there is no scroll on the panel. */
  const [tight, setTight] = useState(false)
  useEffect(() => {
    const glass = document.querySelector('.bezel') ?? document.querySelector('.wmain')
    const measure = () => {
      const h = (glass ?? document.body).getBoundingClientRect().height
      setTight(h > 0 && h < 560)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (glass) ro.observe(glass)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])

  const ref = useEnter<HTMLDivElement>((el, tl) => {
    tl.fromTo(el.querySelectorAll('.boot > div'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.3 }, 0)
      .fromTo(el.querySelector('.hero, .viewhead'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45 }, 0.12)
      .fromTo(el.querySelectorAll('.cmds .cmd'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.07 }, 0.28)
      .fromTo(el.querySelector('.sync'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.5)
  }, [view])

  /** The intro-load ceremony — runs ONCE per page load when the machine
   *  lands on intro: deco blinks "$" → hero types → hero out → deco picks
   *  the header up → content stagger → buttons stagger (first visit only). */
  const heroBeatRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (view !== 'intro') return
    const t0 = setTimeout(() => {
      const decoEl = document.getElementById('deco-line')
      const heroEl = heroBeatRef.current
      if (!decoEl || !heroEl) return
      playIntroTimeline({
        decoEl,
        heroEl,
        purposeEl: document.querySelector('.role-purpose') as HTMLElement | null,
        teaserEl: document.querySelector('.role-teaser') as HTMLElement | null,
        holoEl: document.querySelector('.holo') as HTMLElement | null,
        cmdEls: document.querySelectorAll('.cmds .cmd'),
        syncEl: document.querySelector('.sync') as HTMLElement | null,
      })
    }, 60)
    return () => clearTimeout(t0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])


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
      <main className={'wmain' + (tight ? ' tight' : '')} ref={ref}>
        <div className={'viewcol' + (tight ? ' tight' : '')} key={view} ref={viewRef}>
          <div className="viewgrid">
            <div className="viewtext">
              {view === 'intro' ? (
                <div className="hero">
                  <div className="big chroma" ref={heroBeatRef}>{content.kicker}</div>
                  <div className="role">{content.description}</div>
                  {content.purpose && <div className="role role-purpose">{content.purpose}</div>}
                  {content.teaser && <div className="role role-teaser">{content.teaser}</div>}
                  {content.cta && (
                    <button
                      className="cta-link mono"
                      onClick={() => { window.location.hash = content.cta!.url.replace(/^#/, '') }}
                    >
                      <span className="cta-cmd">$ </span>{content.cta.label} <span className="cta-arr">↗</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="viewhead">
                  <div className="big chroma">{content.kicker}</div>
                  <div className="role">{content.description}</div>
                  {content.cta && (
                    <button
                      className="cta-link mono"
                      onClick={() => { window.location.hash = content.cta!.url.replace(/^#/, '') }}
                    >
                      <span className="cta-cmd">$ </span>{content.cta.label} <span className="cta-arr">↗</span>
                    </button>
                  )}
                </div>
              )}
            </div>
            <Holo content={content} />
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
            {view === 'intro' ? (
              <>
                PORTFOLIO.SYNC{' '}
                <span className="bar">
                  ████████<span className="off">██</span>
                </span>{' '}
                87% — pantry-app rev4 shipped · mmo-ai next
              </>
            ) : content.artifact.sync}
          </div>
        </div>
      </main>
    </Shell>
  )
}
