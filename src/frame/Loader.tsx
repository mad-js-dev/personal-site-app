import { useEffect, useRef, useState } from 'react'
import { useFrame } from './Frame'

const TEXT = 'Loading...'
const TYPE_MS = 70      // per letter, typed (and rewound) as if hand-run
const HOLD_MS = 600     // the word stands this long before rewinding
const REPLAYS = 2       // how many rewind-replay beats play
const BOOT_MS = 95      // per BOOT line — quick line-by-line entry
const BOOT_HOLD = 380   // the boot block stands before the fade
const EXIT_MS = 420     // fade-out before the home takes over

const BOOT: Array<[string, string]> = [
  ['00:00.01 [ OK ]', 'network.link'],
  ['00:00.04 [ OK ]', 'portfolio.mount'],
  ['00:00.08 [ OK ]', 'cv.compile'],
  ['00:00.11 [ OK ]', 'blog.stream'],
  ['00:00.14 [ OK ]', 'contact.listen'],
  ['00:00.15 [ OK ]', 'all systems READY'],
]

type Phase =
  | { kind: 'type'; letters: number }
  | { kind: 'hold' }
  | { kind: 'rewind'; letters: number }
  | { kind: 'replay'; letters: number }
  | { kind: 'boot'; n: number }
  | { kind: 'exit' }

/** Boot loader: caret alone → `Loading...` types (caret riding) → holds →
 *  the dots rewind-replay ×2 → then the BOOT LOG appears QUICKLY line by
 *  line under the loading line (the stacked decor reused from the home)
 *  → fade into the home. Reduced-motion: skipped entirely. */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'type', letters: 0 })
  const replaysRef = useRef(0)
  const { framed } = useFrame()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone()
      return
    }
    let timer: number
    let t: number
    switch (phase.kind) {
      case 'type':
        t = phase.letters + 1
        timer = window.setTimeout(
          () => setPhase(t >= TEXT.length ? { kind: 'hold' } : { kind: 'type', letters: t }),
          TYPE_MS,
        )
        break
      case 'hold':
        if (replaysRef.current >= REPLAYS) {
          setPhase({ kind: 'boot', n: 0 })
        } else {
          timer = window.setTimeout(() => setPhase({ kind: 'rewind', letters: TEXT.length - 1 }), HOLD_MS)
        }
        break
      case 'rewind':
        t = phase.letters - 1
        if (t <= 7) {
          setPhase({ kind: 'replay', letters: 7 })
        } else {
          timer = window.setTimeout(() => setPhase({ kind: 'rewind', letters: t }), TYPE_MS)
        }
        break
      case 'replay':
        t = phase.letters + 1
        if (t >= TEXT.length) {
          replaysRef.current += 1
          timer = window.setTimeout(() => setPhase({ kind: 'hold' }), 200)
        } else {
          timer = window.setTimeout(() => setPhase({ kind: 'replay', letters: t }), TYPE_MS)
        }
        break
      case 'boot':
        if (phase.n >= BOOT.length) {
          timer = window.setTimeout(() => setPhase({ kind: 'exit' }), BOOT_HOLD)
        } else {
          timer = window.setTimeout(() => setPhase({ kind: 'boot', n: phase.n + 1 }), BOOT_MS)
        }
        break
      case 'exit':
        timer = window.setTimeout(onDone, EXIT_MS)
        break
    }
    return () => clearTimeout(timer)
  }, [phase, onDone])

  const letters =
    phase.kind === 'type' || phase.kind === 'rewind' || phase.kind === 'replay'
      ? phase.letters
      : TEXT.length
  const bootN = phase.kind === 'boot' ? phase.n : phase.kind === 'exit' ? BOOT.length : 0

  return (
    <div className={'loader' + (framed ? '' : ' loader-viewport') + (phase.kind === 'exit' ? ' off' : '')} role="status" aria-label="loading">
      <div className="loader-stack">
        <span
          className="loader-text"
          style={{ ['--caret-n' as string]: String(letters) }}
        >
          {TEXT.split('').map((ch, i) => (
            <span key={i} className={'ld-ch' + (i < letters ? ' on' : '')} aria-hidden={i >= letters}>
              {ch}
            </span>
          ))}
          <span className="loader-caret" aria-hidden="true">▊</span>
        </span>
        <div className="loader-boot">
          {BOOT.map(([stamp, msg], i) => (
            <div key={msg} className={i < bootN ? 'in' : undefined}>
              <span className="stamp">{stamp}</span> <span className="ok">✓</span> {msg}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
