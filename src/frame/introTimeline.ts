import { gsap } from 'gsap'

/** The intro-load ceremony (main subview, every load):
 *
 *  0.0   top-left deco = "$" with a blinking block caret
 *  1.0   the header types char-by-char in the stage hero (caret riding)
 *  +hold 0.5s
 *  out   hero header removes (120ms fade, slot reserved)
 *  hand  top-left deco types the full header quickly (~0.5s)
 *  +     content stagger: purpose → teaser → photo power-on
 *  +     buttons stagger one-by-one — ONLY on the first visit
 *
 *  Every settled character occupies a fixed slot (never moves) — the same
 *  contract as the loader. Skipped entirely under prefers-reduced-motion. */

const CEREMONY_KEY = 'intro-beats-seen'

export const isReduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const firstVisitDone = () => sessionStorage.getItem(CEREMONY_KEY) === '1'

/** splits an element's own text into fixed 1ch spans (slot contract) */
function slotify(el: HTMLElement): HTMLElement[] {
  const text = el.textContent ?? ''
  el.textContent = ''
  const spans: HTMLElement[] = []
  for (const ch of text) {
    const s = document.createElement('span')
    s.className = 'slot-ch'
    s.textContent = ch
    s.style.opacity = '0'
    el.appendChild(s)
    spans.push(s)
  }
  const caret = document.createElement('span')
  caret.className = 'ride-caret'
  el.appendChild(caret)
  return spans
}

export function playIntroTimeline(opts: {
  decoEl: HTMLElement
  heroEl: HTMLElement
  purposeEl?: HTMLElement | null
  teaserEl?: HTMLElement | null
  holoEl?: HTMLElement | null
  cmdEls: ArrayLike<HTMLElement>
  syncEl?: HTMLElement | null
  reduced?: boolean
}): gsap.core.Timeline | null {
  const { decoEl, heroEl, purposeEl, teaserEl, holoEl, cmdEls, syncEl } = opts
  if (isReduced() || opts.reduced) return null

  const full = (heroEl.textContent ?? '').trim()
  const tl = gsap.timeline()

  // ── 0.0 — deco = "$" + blinking caret (caret blink = CSS animation)
  decoEl.textContent = ''
  const dDollar = document.createElement('span')
  dDollar.textContent = '$'
  const dCaret = document.createElement('span')
  dCaret.className = 'deco-ct'
  dCaret.textContent = '▊'
  decoEl.appendChild(dDollar)
  decoEl.appendChild(dCaret)

  // ── 1.0 — hero types (fixed slots, caret rides)
  const heroChars = slotify(heroEl)
  const heroCaret = heroEl.querySelector('.ride-caret') as HTMLElement
  let n = 0
  const bump = () => { n += 1; heroCaret.style.left = `${1 + n}ch` }
  const typeDur = heroChars.length * 0.07
  tl.call(() => heroEl.classList.add('typing'), undefined, 1.0)
    .to(heroChars, { opacity: 1, duration: 0.01, stagger: { each: 0.07, onUpdate: bump } }, 1.0)
    .to(heroCaret, { opacity: 0, duration: 0.12 }, 1.0 + typeDur + 0.4)
    .call(() => heroEl.classList.remove('typing'))
    .to(heroEl, { opacity: 0, duration: 0.12 }, 1.0 + typeDur + 0.5)   // hero OUT ~2.6s
    .set(heroEl, { visibility: 'hidden' })

  // ── 2.8 — deco picks the header up (fast typing, caret rides in the deco)
  {
    const chars: HTMLElement[] = []
    for (const ch of full) {
      const s = document.createElement('span')
      s.className = 'slot-ch'
      s.textContent = ch
      s.style.opacity = '0'
      decoEl.appendChild(s)
      chars.push(s)
    }
    tl.to(dCaret, { opacity: 0, duration: 0.05 }, 2.72)
      .to(chars, { opacity: 1, duration: 0.01, stagger: 0.035 }, 2.75)
      .to(dCaret, { opacity: 1, duration: 0.05 }, 2.75 + chars.length * 0.035)
  }

  // ── 3.4 — content stagger (text, then the photo power-on)
  {
    const wave: HTMLElement[] = []
    if (purposeEl) wave.push(purposeEl)
    if (teaserEl) wave.push(teaserEl)
    tl.fromTo(wave, { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.2, duration: 0.3 }, 3.4)
    if (holoEl) tl.fromTo(holoEl, { opacity: 0.12 }, { opacity: 1, duration: 0.45 }, 3.4 + 0.2)
    if (syncEl) tl.fromTo(syncEl, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 3.4 + 0.55)
  }

  // ── 4.2 — buttons one-by-one on the FIRST visit, plain reveal afterwards
  tl.fromTo(cmdEls, { opacity: 0, y: 10 },
    firstVisitDone()
      ? { opacity: 1, y: 0, stagger: 0.0, duration: 0.2 }
      : { opacity: 1, y: 0, stagger: 0.12, duration: 0.25 },
    4.2)
    .call(() => sessionStorage.setItem(CEREMONY_KEY, '1'))

  return tl
}
