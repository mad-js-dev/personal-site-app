import { useEffect, useState } from 'react'

const TEXT = 'Loading'
const TYPE_MS = 70      // per letter, as if hand-typed
const CYCLE = 3         // dots per cycle: 1 → 2 → 3
const CYCLES = 2        // the cycle runs twice, as requested

type Phase = { kind: 'type'; letters: number } | { kind: 'dots'; it: number }

/** Center-of-screen boot loader: caret alone, the word types letter by
 *  letter, then the dots blink one by one (1 → 2 → 3 → 1 → 2 → 3,
 *  two cycles) → onDone. Reduced-motion: skipped entirely. */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'type', letters: 0 })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone()
      return
    }
    let timer: number
    if (phase.kind === 'type') {
      if (phase.letters >= TEXT.length) {
        timer = window.setTimeout(() => setPhase({ kind: 'dots', it: 0 }), 360)
      } else {
        timer = window.setTimeout(() => setPhase({ kind: 'type', letters: phase.letters + 1 }), TYPE_MS)
      }
    } else {
      // pause ½s between ellipsis cycles (after each 1→2→3 run)
      const betweenCycles = (phase.it + 1) % CYCLE === 0
      timer = window.setTimeout(() => {
        const next = phase.it + 1
        if (next >= CYCLE * CYCLES) onDone()
        else setPhase({ kind: 'dots', it: next })
      }, betweenCycles ? 500 : TYPE_MS)
    }
    return () => clearTimeout(timer)
  }, [phase, onDone])

  const typed = phase.kind === 'type' ? TEXT.slice(0, phase.letters) : TEXT
  const dots = phase.kind === 'dots' ? '.'.repeat((phase.it % CYCLE) + 1) : ''

  return (
    <div className="loader" role="status" aria-label="loading">
      <span className="loader-text">
        {typed}
        {dots && <span className="loader-dots">{dots}</span>}
        <span className="loader-caret" aria-hidden="true">▊</span>
      </span>
    </div>
  )
}
