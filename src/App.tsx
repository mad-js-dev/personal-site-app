import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import { BlogStub, ContactStub, CVStub, PortfolioStub } from './pages/Stub'
import { ViewExit } from './fx/view'
import { useAppTransition, warmGlitch } from './fx/glitch/pipeline'

export default function App() {
  const { display, exiting } = useAppTransition()

  // pre-fetch the glitch chunks once the browser is idle (first nav stays instant)
  useEffect(() => {
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }
    const warm = () => warmGlitch()
    if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(warm, { timeout: 4000 })
    else setTimeout(warm, 2000)
  }, [])


  return (
    <ViewExit exiting={exiting}>
      <Routes location={display} key={display.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/blog" element={<BlogStub />} />
        <Route path="/portfolio" element={<PortfolioStub />} />
        <Route path="/cv" element={<CVStub />} />
        <Route path="/contact" element={<ContactStub />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </ViewExit>
  )
}
