import { Link } from 'react-router-dom'
import { Shell } from '../shell/Shell'

export function Stub({ no, fn, desc }: { no: string; fn: string; desc: string }) {
  return (
    <Shell>
      <main className="pmain">
        <div className="win">
          <div className="win-head"><span>{`~/${fn}`}</span><span className="acc">● ROUTED</span></div>
          <div className="win-body">
            <div className="ptitle">$ {fn}</div>
            <div className="pnote">
              {no} — {desc}
              <br />
              ROUTE STUBBED (ADR-0001). CONTENT SHIPS RIGHT AFTER THE HOME SHELL — the
              product comes first, pages land in PG order.
            </div>
            <div className="pback">
              <span className="backarr">←</span> <Link to="/">$ cd ~</Link>
            </div>
          </div>
        </div>
      </main>
    </Shell>
  )
}

export function BlogStub() {
  return <Stub no="PG-2" fn="blog.open()" desc="devlog stream + article pages (BL-1) — taxonomy from the open-points thread." />
}

export function PortfolioStub() {
  return <Stub no="PG-3" fn="portfolio.ls()" desc="selected projects, case by case — every push writes an article." />
}

export function CVStub() {
  return <Stub no="PG-4" fn="cat cv.pdf" desc="the centerpiece — high-grade digital CV, print-ready." />
}

export function ContactStub() {
  return <Stub no="PG-5" fn="mail --compose" desc="one form, no friction; discussion lives on LinkedIn." />
}
