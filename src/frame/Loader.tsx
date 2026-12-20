import { useEffect, useState } from 'react'

const TEXT = 'Loading'
const TYPE_MS = 70      // per letter, as if hand-typed
const CYCLE = 3         // dots per cycle: 1 → 2 → 3
const CYCLES = 3        // the cycle runs three times
const SETTLE_MS = 850   // the typed word stands alone before the dots begin
const EXIT_MS = 420     // fade-out before the home takes over

type Phase = { kind: 'type'; letters: number } | { kind: 'dots'; it: number } | { kind: 'exit' }

/** Center-of-screen boot loader, fluid version: caret alone → the word
 *  fades in letter by letter → the dots transition one by one
 *  (1 → 2 → 3 → 1 → 2 → 3 with a ½s breath between cycles) → the whole
 *  line fades out into the home. Reduced-motion: skipped entirely. */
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
        timer = window.setTimeout(() => setPhase({ kind: 'dots', it: 0 }), SETTLE_MS)
      } else {
        timer = window.setTimeout(() => setPhase({ kind: 'type', letters: phase.letters + 1 }), TYPE_MS)
      }
    } else if (phase.kind === 'dots') {
      const next = phase.it + 1
      if (next >= CYCLE * CYCLES) {
        timer = window.setTimeout(() => setPhase({ kind: 'exit' }), 450)
      } else {
        const betweenCycles = next % CYCLE === 0   // ½s breath between cycles
        timer = window.setTimeout(() => setPhase({ kind: 'dots', it: next }), betweenCycles ? 1000 : TYPE_MS)
      }
    } else {
      timer = window.setTimeout(onDone, EXIT_MS)
    }
    return () => clearTimeout(timer)
  }, [phase, onDone])

  const letters = phase.kind === 'type' ? phase.letters : TEXT.length
  const inDots = phase.kind === 'dots'

  return (
    <div className={'loader' + (phase.kind === 'exit' ? ' off' : '')} role="status" aria-label="loading">
      <span className="loader-text">
        {TEXT.split('').map((ch, i) => (
          <span key={i} className={'ld-ch' + (i < letters ? ' on' : '')} aria-hidden={i >= letters}>
            {ch}
          </span>
        ))}
        <span className={'ld-dots' + (inDots ? ' on' : '')}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={'ld-dot' + (inDots && i <= phase.it % CYCLE ? ' on' : '')} aria-hidden="true">
              .
            </span>
          ))}
        </span>
        <span className="loader-caret on" aria-hidden="true">▊</span>
      </span>
    </div>
  )
}
