import { useEffect, useState } from 'react'

const TEXT = 'Loading'
const ITERATIONS = 3   // 1s per ellipsis step; home releases after

/** Center-of-screen boot loader: text + ellipsis, one dot per second.
 *  FE-only today — the full-stack build later drives ITERATIONS/progress
 *  with real loading states. Reduced-motion: skipped entirely. */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone()
      return
    }
    const i = setInterval(() => {
      setStep((s) => {
        if (s + 1 >= ITERATIONS + 1) {
          clearInterval(i)
          onDone()
          return s
        }
        return s + 1
      })
    }, 1000)
    return () => clearInterval(i)
  }, [])

  return (
    <div className="loader" role="status" aria-label="loading">
      <span className="loader-text">
        {TEXT}
        <span className="loader-dots">{'.'.repeat(step)}</span>
        <span className="loader-caret" aria-hidden="true">▊</span>
      </span>
    </div>
  )
}
