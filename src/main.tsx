import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './styles/crt.css'
import App from './App'
import gsap from 'gsap'

// dev/prod debugging handle: gsap.getTweensOf(...) from the console
;(window as unknown as { gsap: typeof gsap }).gsap = gsap

// HashRouter: GitHub Pages serves no 404-rewrite, so client routing is hash-based.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
