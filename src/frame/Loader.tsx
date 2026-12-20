import { useEffect, useRef, useState } from 'react'

const TEXT = 'Loading...'
const TYPE_MS = 70      // per letter, typed (and rewound) as if hand-run
const HOLD_MS = 600     // the word stands this long before rewinding
const REPLAYS = 1       // how many rewind-replay beats play
const EXIT_MS = 420     // fade-out before the home takes over

type Phase =
  | { kind: 'type'; letters: number }
  | { kind: 'hold' }
  | { kind: 'rewind'; letters: number }
  | { kind: 'replay'; letters: number }
  | { kind: 'exit' }

/** Boot loader, scrubbing version: caret alone → the word types letter by
 *  letter (incl. the '...', caret riding) → holds 0.6s → REWINDS the dots
 *  back out → replays them → holds → fades into the home.
 *  Reduced-motion: skipped entirely. */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'type', letters: 0 })
  const replaysRef = useRef(0)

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
          setPhase({ kind: 'exit' })
        } else {
          // rewind three dots: 10 → 7
          timer = window.setTimeout(() => setPhase({ kind: "rewind", letters: TEXT.length - 1 }), HOLD_MS)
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

  return (
    <div className={'loader' + (phase.kind === 'exit' ? ' off' : '')} role="status" aria-label="loading">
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
    </div>
  )
}
