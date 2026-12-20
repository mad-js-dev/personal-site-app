import { useEffect, useState } from 'react'

const TEXT = 'Loading'
const DOTS = '...'
const TYPE_MS = 70      // per letter, as if hand-typed
const ITERATIONS = 3    // full dots-pulse per second, after the word is typed

type Phase = { kind: 'type'; letters: number } | { kind: 'dots'; it: number }

/** Center-of-screen boot loader: caret alone on the left, the word types
 *  letter by letter, then the three dots pulse once per second ×3 → onDone.
 *  Reduced-motion: skipped entirely. Full-stack later drives real states. */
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
        timer = window.setTimeout(() => setPhase({ kind: 'dots', it: 0 }), 260)
      } else {
        timer = window.setTimeout(() => setPhase({ kind: 'type', letters: phase.letters + 1 }), TYPE_MS)
      }
    } else {
      timer = window.setTimeout(() => {
        if (phase.it + 1 >= ITERATIONS) onDone()
        else setPhase({ kind: 'dots', it: phase.it + 1 })
      }, 1000)
    }
    return () => clearTimeout(timer)
  }, [phase, onDone])

  const typed = phase.kind === 'type' ? TEXT.slice(0, phase.letters) : TEXT
  const showDots = phase.kind === 'dots'

  return (
    <div className="loader" role="status" aria-label="loading">
      <span className="loader-text">
        {typed}
        {showDots && (
          <span key={phase.kind === 'dots' ? phase.it : 0} className="loader-dots">{DOTS}</span>
        )}
        <span className="loader-caret" aria-hidden="true">▊</span>
      </span>
    </div>
  )
}
