import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { EXIT_MS, reduced, fxGate } from '../view'
import { GLITCH_VERT, GLITCH_FRAG } from './shader'

type Mods = {
  pixi: typeof import('pixi.js')
  shot: typeof import('modern-screenshot')
}

const VERT = GLITCH_VERT
const FRAG = GLITCH_FRAG

let mods: Mods | null = null
let modsFailed = false
let running = false

export function glitchBusy(): boolean {
  return running
}

export function warmGlitch(): void {
  void ensure()
}

async function ensure(): Promise<Mods | null> {
  if (mods) return mods
  if (modsFailed) return null
  try {
    const [pixi, shot] = (await Promise.all([
      import('pixi.js'),
      import('modern-screenshot'),
    ])) as [typeof import('pixi.js'), typeof import('modern-screenshot')]
    mods = { pixi, shot }
    return mods
  } catch (err) {
    console.warn('[glitch] chunks not loadable — CSS transitions only', err)
    modsFailed = true
    return null
  }
}

const isFx = (el: Node): boolean => {
  try {
    return el instanceof HTMLElement && el.classList.contains('fx') === true
  } catch {
    return false
  }
}

/** Snapshot `el` with modern-screenshot, excluding the live `.fx` overlays
 *  (they stay real DOM above the WebGL canvas). */
async function snapshotView(m: Mods, el: HTMLElement, scale: number): Promise<HTMLCanvasElement> {
  return m.shot.domToCanvas(el, { scale, filter: (node) => !isFx(node) })
}

/**
 * Full route-change glitch:
 *   1. snapshot the outgoing view (real pixels, FX excluded)
 *   2. PixiJS WebGL overlay — glitch OUT on the snapshot
 *   3. swap the router underneath at peak strength
 *   4. snapshot the incoming view, texture-swap, glitch IN
 *   5. teardown
 * Returns false when the caller must fall back to the CSS transition
 * (no WebGL, chunks missing, reduced motion, or a snapshot error).
 */
export async function glitchSwap(
  swap: () => void,
  flavor?: { outMs: number; holdMs: number; inMs: number; seed?: number },
): Promise<boolean> {
  if (reduced() || running) return false
  running = true
  let app: import('pixi.js').Application | null = null
  let overlayCanvas: HTMLCanvasElement | null = null
  try {
    const m = await ensure()
    if (!m) return false
    // framed desktop: glitch the GLASS (the screen inside the machine);
    // frameless: glitch the whole viewport as before.
    const { frameTarget } = await import('../../frame/target')
    const rootEl =
      frameTarget.framed && frameTarget.screen ? frameTarget.screen : document.querySelector<HTMLElement>('#root')
    const bezelEl = frameTarget.framed ? frameTarget.bezel : null
    if (!rootEl) return false

    const scale = Math.min(2, window.devicePixelRatio || 1)
    const { Application, Sprite, Texture, Filter, GlProgram, UniformGroup } = m.pixi

    // 1 — outgoing snapshot
    const canvasOut = await snapshotView(m, rootEl, scale)
    if (!canvasOut) return false

    // 2 — stage the WebGL overlay
    app = new Application()
    await app.init({
      preference: 'webgl',
      backgroundAlpha: 0,
      resizeTo: bezelEl ?? window,
      antialias: false,
      autoDensity: true,
      resolution: scale,
      canvas: document.createElement('canvas'),
    })
    overlayCanvas = app.canvas as unknown as HTMLCanvasElement
    overlayCanvas.classList.add('glitch-overlay')
    if (bezelEl) {
      overlayCanvas.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;z-index:28;pointer-events:auto;overflow:hidden;'
      bezelEl.appendChild(overlayCanvas)
    } else {
      overlayCanvas.style.cssText =
        'position:fixed;inset:0;width:100vw;height:100vh;z-index:15;pointer-events:auto;'
      document.body.appendChild(overlayCanvas)
    }

    const f = flavor ?? { outMs: 150, holdMs: 60, inMs: 160 }
    const uniforms = new UniformGroup({
      uStrength: { value: 0, type: 'f32' },
      uTime: { value: 0, type: 'f32' },
      uSeed: { value: flavor?.seed ?? Math.random(), type: 'f32' },
    })
    const filter = new Filter({
      glProgram: GlProgram.from({ vertex: VERT, fragment: FRAG, name: 'route-glitch' }),
      resources: { uGlitch: uniforms },
    })
    const sprite = new Sprite(Texture.from(canvasOut))
    sprite.filters = [filter]
    app.stage.addChild(sprite)
    sprite.scale.set(app.screen.width / canvasOut.width, app.screen.height / canvasOut.height)
    const theApp = app
    const theUniforms = uniforms

    const debug = {
      render: () => {
        theApp.render()
      },
      setStrength: (p: number, time: number) => {
        theUniforms.uniforms.uStrength = p
        theUniforms.uniforms.uTime = time
        theApp.render()
      },
      get state() {
        return {
          strength: theUniforms.uniforms.uStrength,
          time: theUniforms.uniforms.uTime,
          canvas: overlayCanvas !== null,
        }
      },
    }
    ;(window as unknown as Record<string, unknown>).__glitch = debug

    const runPhase = (from: number, to: number, ms: number): Promise<void> =>
      new Promise((resolve) => {
        const t0 = performance.now()
        let settled = false
        const settle = (final: number) => {
          if (settled) return
          settled = true
          theUniforms.uniforms.uStrength = final
          theApp.render()
          resolve()
        }
        const watchdog = setTimeout(() => settle(to), ms * 3 + 600)
        void watchdog
        const tick = () => {
          if (settled) return
          const t = Math.min(1, (performance.now() - t0) / ms)
          theUniforms.uniforms.uStrength = from + (to - from) * t
          theUniforms.uniforms.uTime = (performance.now() - t0) / 1000
          theApp.render()
          if (t >= 1) {
            settled = true
            clearTimeout(watchdog)
            resolve()
            return
          }
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })

    // OUT — glitch up to peak
    await runPhase(0, 1, f.outMs)

    // 3 — swap the view underneath at peak strength
    swap()
    fxGate.pend = 2
    await new Promise((r) => setTimeout(r, f.holdMs)) // let React commit the incoming view

    // 4 — IN: the glitch keeps running (gentle jitter) while the overlay
    //     fades out, revealing the committed view underneath
    const fadeEl = overlayCanvas as HTMLCanvasElement
    const jT0 = performance.now()
    const jitter = setInterval(() => {
      if (!theApp.render) return
      theUniforms.uniforms.uStrength = 0.82 + Math.random() * 0.18
      theUniforms.uniforms.uTime = (performance.now() - jT0) / 1000
      theApp.render()
    }, 40)
    fadeEl.style.transition = `opacity ${f.inMs}ms ease`
    void document.body.offsetWidth // flush so the transition runs
    fadeEl.style.opacity = '0'
    await new Promise((r) => setTimeout(r, f.inMs))
    clearInterval(jitter)

    return true
  } catch (err) {
    console.warn('[glitch] failed — falling back to CSS transition', err)
    return false
  } finally {
    running = false
    delete (window as unknown as Record<string, unknown>).__glitch
    if (overlayCanvas && overlayCanvas.isConnected) overlayCanvas.remove()
    if (app) {
      try {
        app.destroy(true, { children: true, texture: true, textureSource: true })
      } catch {
        try {
          app.destroy(true)
        } catch {
          /* best effort teardown */
        }
      }
    }
    overlayCanvas = null
    app = null
  }
}

/** Router hook: glitch-first with graceful CSS fallback. `exiting` drives
 *  the ViewExit wrapper only on the fallback path — during the glitch the
 *  canvas covers the real view, so nothing needs to fade. */
export function useAppTransition() {
  const location = useLocation()
  const [display, setDisplay] = useState(location)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    if (location.pathname === display.pathname) return
    let cancelled = false
    fxGate.pend = 2
    ;(async () => {
      const ok = await glitchSwap(() => {
        if (!cancelled) setDisplay(location)
      })
      if (cancelled) return
      if (ok) return
      fxGate.pend = 0
      setExiting(true)
      setTimeout(() => {
        if (!cancelled) {
          setDisplay(location)
          setExiting(false)
        }
      }, EXIT_MS)
    })()
    return () => {
      cancelled = true
    }
  }, [location, display.pathname])

  return { display, exiting }
}
