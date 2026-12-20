import { useEffect, useState } from 'react'

const TEXT = 'Loading...'
const TYPE_MS = 70      // per letter, as if hand-typed
const SETTLE_MS = 850   // the typed word (caret riding) stands before the fade
const EXIT_MS = 420     // fade-out before the home takes over

type Phase = { kind: 'type'; letters: number } | { kind: 'exit' }

/** Center-of-screen boot loader: caret alone on the left, the word types
 *  letter by letter (caret riding), holds, then the line fades out into
 *  the home. Reduced-motion: skipped entirely. Ellipsis removed
 *  2026-12-19 per Brayser. */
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
        timer = window.setTimeout(() => setPhase({ kind: 'exit' }), SETTLE_MS)
      } else {
        timer = window.setTimeout(() => setPhase({ kind: 'type', letters: phase.letters + 1 }), TYPE_MS)
      }
    } else {
      timer = window.setTimeout(onDone, EXIT_MS)
    }
    return () => clearTimeout(timer)
  }, [phase, onDone])

  const typed = phase.kind === 'type' ? TEXT.slice(0, phase.letters) : TEXT

  return (
    <div className={'loader' + (phase.kind === 'exit' ? ' off' : '')} role="status" aria-label="loading">
      <span className="loader-text">
        {typed.split('').map((ch, i) => (
          <span key={i} className={'ld-ch' + (i < typed.length ? ' on' : '')} aria-hidden={i >= typed.length}>
            {ch}
          </span>
        ))}
        <span className="loader-caret" aria-hidden="true">▊</span>
      </span>
    </div>
  )
}
