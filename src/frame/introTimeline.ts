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

  // ── 0.0 — deco = fixed "$" (static, no caret)
  decoEl.textContent = '$'

  // ── 1.0 — the header appears as an empty line with a BLINKING caret;
  //          after 3 blips (~1s) the typing begins
  const heroChars = slotify(heroEl)
  const heroCaret = heroEl.querySelector('.ride-caret') as HTMLElement
  heroCaret.style.left = '0ch'
  heroCaret.classList.add('blink')
  let n = 0
  const bump = () => { n += 1; heroCaret.style.left = `${n}ch` }
  const typeDur = heroChars.length * 0.07
  tl.set(heroCaret, { opacity: 1 }, 1.0)
    .call(() => heroEl.classList.add('typing'), undefined, 1.0)
    // ── 2.0 — typing: caret turns solid and rides; chars light one by one
    .call(() => heroCaret.classList.remove('blink'), undefined, 2.0)
    .to(heroChars, { opacity: 1, duration: 0.01, stagger: { each: 0.07, onUpdate: bump } }, 2.0)
    .to(heroCaret, { opacity: 0, duration: 0.12 }, 2.0 + typeDur + 0.4)

  // ── 3.6 — after ½s hold: hero fades out and, AT THE SAME MOMENT, the
  //          top-left deco becomes the full header (no re-typing)
  {
    const chars: HTMLElement[] = []
    tl.set(decoEl, { textContent: ' ' }, 3.55)
      .call(() => {
        decoEl.textContent = ''
        const space = document.createElement('span')
        space.textContent = ' '
        decoEl.appendChild(space)
        for (const ch of full) {
          const sp = document.createElement('span')
          sp.className = 'slot-ch'
          sp.textContent = ch
          sp.style.opacity = '0'
          decoEl.appendChild(sp)
          chars.push(sp)
        }
      }, undefined, 3.55)
      .to(chars, { opacity: 1, duration: 0.12, stagger: 0 }, 3.6)
  }
  tl.to(heroEl, { opacity: 0, duration: 0.12 }, 3.6)
    .set(heroEl, { visibility: 'hidden' })

  // ── 3.9 — content stagger (text, then the photo power-on)
  {
    const wave: HTMLElement[] = []
    if (purposeEl) wave.push(purposeEl)
    if (teaserEl) wave.push(teaserEl)
    tl.fromTo(wave, { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.2, duration: 0.3 }, 3.9)
    if (holoEl) tl.fromTo(holoEl, { opacity: 0.12 }, { opacity: 1, duration: 0.45 }, 4.1)
    if (syncEl) tl.fromTo(syncEl, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 4.45)
  }

  // ── 4.7 — buttons one-by-one on the FIRST visit, plain reveal afterwards
  tl.fromTo(cmdEls, { opacity: 0, y: 10 },
    firstVisitDone()
      ? { opacity: 1, y: 0, stagger: 0.0, duration: 0.2 }
      : { opacity: 1, y: 0, stagger: 0.12, duration: 0.25 },
    4.7)
    .call(() => sessionStorage.setItem(CEREMONY_KEY, '1'))

  return tl
}
