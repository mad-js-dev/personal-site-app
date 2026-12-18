import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import { BlogStub, ContactStub, CVStub, PortfolioStub } from './pages/Stub'
import { ViewExit, useRouterTransition } from './fx/view'

export default function App() {
  const { display, exiting } = useRouterTransition()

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
