import { Link } from 'react-router-dom'
import { Shell } from '../shell/Shell'
import { useEnter } from '../fx/view'

const BOOT: Array<[string, string]> = [
  ['00:00.01 [ OK ]', 'network.link'],
  ['00:00.04 [ OK ]', 'portfolio.mount'],
  ['00:00.08 [ OK ]', 'cv.compile'],
  ['00:00.11 [ OK ]', 'blog.stream'],
  ['00:00.14 [ OK ]', 'contact.listen'],
  ['00:00.15 [ OK ]', 'all systems — READY'],
]

const COMMANDS: Array<{ no: string; fn: string; desc: string; to: string }> = [
  { no: '[01]', fn: 'blog.open()', desc: 'devlog + articles — in public', to: '/blog' },
  { no: '[02]', fn: 'portfolio.ls()', desc: 'selected projects', to: '/portfolio' },
  { no: '[03]', fn: 'cat cv.pdf', desc: 'the centerpiece', to: '/cv' },
  { no: '[04]', fn: 'mail --compose', desc: 'direct line, no friction', to: '/contact' },
]

export default function Home() {
  const ref = useEnter<HTMLDivElement>((el, tl) => {
    tl.fromTo(el.querySelectorAll('.boot > div'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.3 }, 0)
      .fromTo(el.querySelector('.hero'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45 }, 0.12)
      .fromTo(el.querySelectorAll('.cmds .cmd'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.07 }, 0.28)
      .fromTo(el.querySelector('.sync'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.5)
      .fromTo(el.querySelectorAll('.pill'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.05 }, 0.55)
  })

  return (
    <Shell>
      <main className="wmain" ref={ref}>
        <div className="boot">
          {BOOT.map(([stamp, msg]) => (
            <div key={msg}>
              <span className="stamp">{stamp}</span> <span className="ok">✓</span> {msg}
            </div>
          ))}
        </div>

        <div className="hero">
          <div className="big chroma">
            $ whoami — <span style={{ color: 'var(--bright)' }}>BRAYSER BRYCE'R</span>
            <span className="caret">▊</span>
          </div>
          <div className="role">
            Software builder — games, systems, AI and web. One site where all of it lives:
            CV in the center, portfolio around it, blog in public, contact for real.
          </div>
        </div>

        <div className="cmds">
          {COMMANDS.map((c) => (
            <Link className="cmd" key={c.to} to={c.to}>
              <span><span className="no">{c.no}</span>{c.fn}</span>
              <span className="desc">{c.desc}</span>
              <span className="arr">→</span>
            </Link>
          ))}
        </div>

        <div className="sync">
          PORTFOLIO.SYNC <span className="bar">████████<span className="off">██</span></span> 87% — pantry-app rev4 shipped · mmo-ai next
        </div>
        <div className="actions">
          <Link className="pill hot" to="/cv">→ VIEW CV</Link>
          <Link className="pill" to="/portfolio">EXPLORE WORK</Link>
          <Link className="pill" to="/contact">CONTACT</Link>
        </div>
      </main>
    </Shell>
  )
}
