import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import { ViewExit } from './fx/view'
import { Frame } from './frame/Frame'
import { useAppTransition, warmGlitch } from './fx/glitch/pipeline'

export default function App() {
  const { display, exiting } = useAppTransition()

  // pre-fetch the glitch chunks once the browser is idle... and on ANY
  // pointerdown over a command/menu control (first nav must not pay the chunk)
  useEffect(() => {
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
    }
    const warm = () => warmGlitch()
    if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(warm, { timeout: 4000 })
    else setTimeout(warm, 2000)
    const onDown = () => {
      if (!document.querySelector('.glitch-overlay')) warm()
      document.removeEventListener('pointerdown', onDown)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [])

  return (
    <ViewExit exiting={exiting}>
      <Frame>
        <Routes location={display} key={display.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/blog" element={<Home initialSection="blog" />} />
          <Route path="/portfolio" element={<Home initialSection="portfolio" />} />
          <Route path="/cv" element={<Home initialSection="cv" />} />
          <Route path="/contact" element={<Home initialSection="contact" />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Frame>
    </ViewExit>
  )
}
