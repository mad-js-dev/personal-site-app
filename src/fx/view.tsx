import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'

export const EXIT_MS = 240
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Set by the glitch pipeline before a route swap: the incoming view(s)
 *  skip their entrance timelines (the canvas already carries the motion).
 *  Counts consumptions — page hook + nested hooks (panels) each take one,
 *  so EVERY entrance in a glitched arrival mounts pre-animated. */
export const fxGate = {
  skip: false,
  /** skip budget remaining for the arriving view's entrances */
  pend: 0,
}

/** Take one skip slot; true while budget remains (glitched arrivals give 2). */
export function consumeSkip(): boolean {
  if (fxGate.pend > 0) {
    fxGate.pend -= 1
    return true
  }
  return fxGate.skip
}


/** Intercepts location changes: plays a short exit on the current view,
 *  then swaps. `display` is the location whose content is MOUNTED;
 *  `exiting` is true during the exit window. */
export function useRouterTransition() {
  const location = useLocation()
  const [display, setDisplay] = useState(location)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    if (location.pathname === display.pathname) return
    setExiting(true)
    const t = setTimeout(() => {
      setDisplay(location)
      setExiting(false)
    }, EXIT_MS)
    return () => clearTimeout(t)
  }, [location, display.pathname])

  return { display, exiting }
}

/** GSAP exit on the outgoing view (opacity + small y). Ambient FX live
 *  outside this wrapper on purpose — chrome must not blink on navigation. */
export function ViewExit({ exiting, children }: { exiting: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (exiting) {
      if (reduced()) return
      gsap.to(el, { opacity: 0, y: 10, duration: 0.22, ease: 'power1.in', overwrite: 'auto' })
    } else {
      gsap.set(el, { clearProps: 'opacity,transform' })
    }
  }, [exiting])

  return <div ref={ref}>{children}</div>
}

/** Per-view GSAP entrance: `play` receives the container root and a fresh
 *  timeline; scope is the container (StrictMode-safe via ctx.revert()). */
export function useEnter<T extends HTMLElement>(
  play: (el: T, tl: gsap.core.Timeline) => void,
  deps: unknown[] = [],
) {
  const ref = useRef<T>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced()) return
    if (consumeSkip()) {
      return
    }
    const ctx = gsap.context(() => {
      // fromTo tweens carry their own 'from' state (immediateRender) —
      // the container itself must stay untouched or the view never shows.
      const tl = gsap.timeline({ defaults: { ease: 'power2.out', duration: 0.4 } })
      play(el, tl)
    }, el)
    return () => {
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return ref
}
