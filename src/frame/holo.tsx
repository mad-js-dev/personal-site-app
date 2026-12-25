import { useEffect, useRef, useState } from 'react'

export type HoloKind = 'monolith' | 'strata' | 'terrain' | 'dossier' | 'beacon'

const KINDS: Record<string, HoloKind> = {
  intro: 'monolith',
  blog: 'strata',
  portfolio: 'terrain',
  cv: 'dossier',
  contact: 'beacon',
}

const HOLO_TITLES: Record<string, string> = {
  monolith: 'CORE.SLAB — BRAIS',
  strata: 'BLOG.STRATA — LOG STACK',
  terrain: '▮ MMO-AI — CONTOUR WORLD',
  dossier: 'CV.OPENING — DOSSIER',
  beacon: 'MAIL.LISTEN — BEACON',
}

type Role = 'phos' | 'acc' | 'dim'
type Palette = Record<Role, number> & { bg: string }

/** Reads the live theme tokens and lifts the line-work into the emissive
 *  range (the glass is a self-luminous CRT — dark ink from light frames
 *  gets hue-preserving whitening until it glows). */
function paletteFrom(root: HTMLElement): Palette {
  const css = getComputedStyle(root)
  const parse = (v: string): [number, number, number] => {
    const n = parseInt(v.trim().replace('#', ''), 16)
    if (!Number.isFinite(n) || v.trim().length < 6) return [0, 0, 0]
    return [n >> 16 & 255, n >> 8 & 255, n & 255]
  }
  const lum = ([r, g, b]: [number, number, number]) =>
    (0.299 * r + 0.587 * g + 0.114 * b) / 255
  const lift = (v: string, target: number): number => {
    const c = parse(v)
    const l = lum(c)
    if (l >= target || l <= 0) return (c[0] << 16) | (c[1] << 8) | c[2]
    // scale toward white preserving hue
    const k = target / l
    const mix = (ch: number) => Math.min(255, Math.round(ch * k + 255 * (1 - k) * 0.25))
    return (mix(c[0]) << 16) | (mix(c[1]) << 8) | mix(c[2])
  }
  return {
    phos: lift(css.getPropertyValue('--phos-text'), 0.62),
    acc: lift(css.getPropertyValue('--acc'), 0.58),
    dim: lift(css.getPropertyValue('--phos-dim'), 0.34),
    bg: css.getPropertyValue('background-color').trim() || 'rgb(5,9,5)',
  }
}

/** The holographic artifact — the machine's glass reading of a section.
 *  Lazy three.js, drag-orbit + wheel-zoom, idle spin. Colors LIVE in the
 *  theme: every material is role-tagged and repaints when the knob turns
 *  or the light/dark switch flips. */
export default function Holo({ view }: { view: string }) {
  const kind = KINDS[view] ?? 'monolith'
  const hostRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let dead = false
    let raf = 0
    let mo: MutationObserver | undefined
    setReady(false)
    const host = hostRef.current
    if (!host) return

    void (async () => {
      const [THREE, { OrbitControls }] = await Promise.all([
        import('three'),
        import('three/examples/jsm/controls/OrbitControls.js'),
      ])
      if (dead) return
      const root = document.documentElement

      let palette = paletteFrom(root)
      const reg: Array<{ m: import('three').Material; role: Role }> = []
      const bind = (m: import('three').Material, role: Role) => {
        reg.push({ m, role })
        return m
      }
      const scene = new THREE.Scene()
      const cam = new THREE.PerspectiveCamera(46, host.clientWidth / host.clientHeight, 0.1, 400)
      const ren = new THREE.WebGLRenderer({ antialias: true, alpha: false })
      ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
      ren.setSize(host.clientWidth, host.clientHeight)
      host.appendChild(ren.domElement)
      scene.background = new THREE.Color(palette.bg)

      const repaint = () => {
        palette = paletteFrom(root)
        const panel = panelRef.current
        if (panel) palette.bg = getComputedStyle(panel).backgroundColor || palette.bg
        for (const { m, role } of reg) {
          ;(m as import('three').LineBasicMaterial).color?.setHex?.(palette[role])
        }
        scene.background = new THREE.Color(palette.bg)
        ren.render(scene, cam)
      }

      const ctl = new OrbitControls(cam, ren.domElement)
      ctl.enableDamping = true
      ctl.dampingFactor = 0.08
      ctl.enablePan = false
      const prefersStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ctl.autoRotate = !prefersStill
      ctl.autoRotateSpeed = 0.9
      ctl.maxPolarAngle = Math.PI * 0.52
      ren.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault()
        setReady(false)
      }, { once: true })

      // follow the theme knob + light/dark switch live
      mo = new MutationObserver(() => repaint())
      mo.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] })

      type Built = { update?: (t: number) => void }
      const built: Built = (await buildScene(kind, scene, THREE, {
        line: (geo, role, opacity = 1) =>
          new THREE.LineSegments(new THREE.EdgesGeometry(geo),
            bind(new THREE.LineBasicMaterial({ transparent: true, opacity }), role)),
        raw: (mat, role) => { void bind(mat, role); return mat },
      })) as Built
      cam.position.set(...cameraFor(kind))
      if (kind === 'strata') ctl.target.set(0, 1.4, 0)
      else if (kind === 'terrain') ctl.target.set(0, 2, 0)
      else if (kind === 'beacon') ctl.target.set(0, 1.6, 0)

      const ro = new ResizeObserver(() => {
        if (!host.clientWidth || !host.clientHeight) return
        cam.aspect = (host.clientWidth || 1) / (host.clientHeight || 1)
        cam.updateProjectionMatrix()
        ren.setSize(host.clientWidth, host.clientHeight)
      })
      ro.observe(host)

      const tick = () => {
        if (dead) return
        ctl.update()
        built.update?.(performance.now() / 1000)
        ren.render(scene, cam)
        raf = requestAnimationFrame(tick)
      }
      tick()
      requestAnimationFrame(() => { if (!dead) setReady(true) })
    })()

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      mo?.disconnect()
      while (host.firstChild) host.removeChild(host.firstChild)
    }
  }, [kind])

  return (
    <div className={'holo' + (ready ? ' on' : '')} aria-hidden="true">
      <div className="holo-head">{HOLO_TITLES[kind]}</div>
      <div className="holo-glass" ref={panelRef}>
        <div ref={hostRef} className="holo-stage" />
      </div>
      <span className="holo-hint">DRAG ORBIT · WHEEL ZOOM</span>
      {!ready && <span className="holo-ignition">CALIBRATING…</span>}
    </div>
  )
}

function cameraFor(kind: string): [number, number, number] {
  switch (kind) {
    case 'monolith': return [9, 6, 13]
    case 'strata': return [11.5, 9, 11.5]
    case 'terrain': return [34, 22, 34]
    case 'dossier': return [7.5, 6.2, 12.5]
    default: return [10, 7, 12]
  }
}

async function buildScene(
  kind: string,
  scene: import('three').Scene,
  THREE: typeof import('three'),
  P: {
    line: (geo: import('three').BufferGeometry, role: 'phos' | 'acc' | 'dim', opacity?: number) => import('three').Object3D
    raw: (mat: import('three').LineBasicMaterial | import('three').PointsMaterial, role: 'phos' | 'acc' | 'dim') => import('three').Material
  },
): Promise<unknown> {
  const L = P.line

  if (kind === 'monolith') {
    const g = new THREE.Group()
    g.add(L(new THREE.BoxGeometry(4.4, 7.2, 2.2), 'phos'))
    const carve = L(new THREE.BoxGeometry(1.4, 5, 0.05), 'acc', 0.8)
    carve.position.x = 0.35
    g.add(carve)
    const base = L(new THREE.BoxGeometry(7.4, 0.5, 4.6), 'dim', 0.9)
    base.position.y = -3.9
    g.add(base)
    const ring = L(new THREE.TorusGeometry(6.4, 0.012, 4, 90), 'dim', 0.7)
    ring.rotation.x = Math.PI / 2.15
    g.add(ring)
    scene.add(g)
    return {}
  }

  if (kind === 'strata') {
    const posts = [
      [5.6, 3.4, -3.0], [4.9, 3.0, -0.9], [4.2, 2.7, 1.2], [3.4, 2.4, 3.3], [2.5, 2.0, 5.5],
    ] as const
    posts.forEach(([w, d, y], i) => {
      const bright = i === posts.length - 1
      const slab = L(new THREE.BoxGeometry(w, 0.55, d), bright ? 'acc' : i % 2 ? 'phos' : 'dim', bright ? 0.95 : 0.55)
      slab.position.y = y
      scene.add(slab)
      const fill = L(new THREE.PlaneGeometry(w, d), 'dim', 0.22)
      fill.rotation.x = -Math.PI / 2
      fill.position.y = y + 0.28
      scene.add(fill)
    })
    const thread = L(new THREE.BoxGeometry(0.02, 9.6, 0.02), 'acc', 0.6)
    thread.position.y = 1.3
    scene.add(thread)
    return {}
  }

  if (kind === 'terrain') {
    const G = 64
    const geo = new THREE.PlaneGeometry(G, G, G, G)
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i); const y = p.getY(i)
      const h1 = 3.4 * Math.sin(x * 0.22) * Math.cos(y * 0.18)
      const h2 = 1.9 * Math.sin((x + y) * 0.31)
      const ridge = Math.max(0, 6 - Math.abs(Math.hypot(x - 8, y + 6) - 9) * 0.8)
      p.setZ(i, h1 + h2 + ridge)
    }
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geo),
      P.raw(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.42 }), 'phos'))
    wire.rotation.x = -Math.PI / 2
    scene.add(wire)
    for (const lv of [-2, 0, 2, 4, 6]) {
      const pl = L(new THREE.PlaneGeometry(G * 1.02, G * 1.02), 'acc', 0.13)
      pl.rotation.x = -Math.PI / 2
      pl.position.y = lv
      scene.add(pl)
    }
    const mk = new THREE.BufferGeometry()
    mk.setAttribute('position', new THREE.Float32BufferAttribute([8, 6, -6.6, -8, 3.4, 8], 3))
    scene.add(new THREE.Points(mk, P.raw(new THREE.PointsMaterial({ size: 3.4, sizeAttenuation: false }), 'acc')))
    return {}
  }

  if (kind === 'dossier') {
    const doc = new THREE.Group()
    doc.add(L(new THREE.PlaneGeometry(7.6, 10.4), 'phos', 0.8))
    const ws = [0.78, 0.6, 0.82, 0.7, 0.5, 0.8, 0.64, 0.72, 0.42]
    for (let i = 0; i < 9; i++) {
      const y = 3.4 - i * 1.05
      const rl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(
        [new THREE.Vector3(-3, y, 0), new THREE.Vector3(-3 + 6 * ws[i], y, 0)]),
        P.raw(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.6 }), 'dim'))
      doc.add(rl)
    }
    const ttl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(
      [new THREE.Vector3(-3, 4.4, 0), new THREE.Vector3(3, 4.4, 0)]),
      P.raw(new THREE.LineBasicMaterial(), 'acc'))
    doc.add(ttl)
    const stamp = L(new THREE.PlaneGeometry(2.6, 1.1), 'acc', 0.7)
    stamp.position.set(2, 1, 0.05)
    stamp.rotation.z = -0.13
    doc.add(stamp)
    doc.rotation.x = -0.12
    doc.rotation.y = 0.18
    scene.add(doc)
    return {}
  }

  // beacon
  scene.add(L(new THREE.SphereGeometry(3.1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), 'phos', 0.5))
  scene.add(L(new THREE.BoxGeometry(0.09, 5.6, 0.09), 'acc'))
  const rings: import('three').Object3D[] = []
  for (let i = 0; i < 4; i++) {
    const r = L(new THREE.TorusGeometry(3.2, 0.012, 3, 72), 'acc', 0.1 + i * 0.18)
    r.rotation.x = Math.PI / 2
    r.position.y = 0.06
    r.userData.phase = i * 1.4
    rings.push(r)
    scene.add(r)
  }
  for (const rr of [1.4, 2.2]) {
    const arc = L(new THREE.TorusGeometry(rr, 0.01, 3, 60, Math.PI), 'dim', 0.75)
    arc.rotation.x = Math.PI / 2
    arc.position.y = rr * 0.35
    scene.add(arc)
  }
  return {
    update: (t: number) => {
      for (const r of rings) {
        const p = ((t * 0.34 + r.userData.phase) % 1) as number
        r.scale.setScalar(1 + p * 3.2)
        const m = (r as import('three').Line).material as import('three').LineBasicMaterial
        m.opacity = (1 - p) * 0.5
      }
    },
  }
}
