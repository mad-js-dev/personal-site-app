import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import { BlogStub, ContactStub, CVStub, PortfolioStub } from './pages/Stub'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/blog" element={<BlogStub />} />
      <Route path="/portfolio" element={<PortfolioStub />} />
      <Route path="/cv" element={<CVStub />} />
      <Route path="/contact" element={<ContactStub />} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
