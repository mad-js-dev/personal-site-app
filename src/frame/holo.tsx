import { useEffect, useRef, useState } from 'react'

export type HoloKind = 'monolith' | 'strata' | 'terrain' | 'dossier' | 'beacon'

const KINDS: Record<string, HoloKind> = {
  intro: 'monolith',
  blog: 'strata',
  portfolio: 'terrain',
  cv: 'dossier',
  contact: 'beacon',
}

/** Holographic 3D artifact — the machine's glass reading of a section.
 *  Lazy-loads three.js on first mount; drag-orbit + wheel-zoom + idle
 *  rotation; tinted from the theme's --phos/--acc/--dim tokens. */
export default function Holo({ view }: { view: string }) {
  const kind = KINDS[view] ?? 'monolith'
  const hostRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let dead = false
    let raf = 0
    setReady(false)
    const host = hostRef.current
    if (!host) return

    void (async () => {
      const [THREE, { OrbitControls }] = await Promise.all([
        import('three'),
        import('three/examples/jsm/controls/OrbitControls.js'),
      ])
      if (dead) return
      const css = getComputedStyle(document.documentElement)
      const lum = (hex: string) => {
        const n = parseInt(hex.replace('#', ''), 16)
        if (!Number.isFinite(n) || hex.length < 6) return 0
        const [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255]
        return (0.299 * r + 0.587 * g + 0.114 * b) / 255
      }
      const pick = (name: string, darkFallback: number, brightFallback: number) => {
        const v = css.getPropertyValue(name).trim()
        // the glass is an emissive CRT: its line-work must glow against the
        // dark phosphor — if the theme's ink is dark (light frames), ride the
        // emissive fallbacks instead
        return lum(v) > 0.35 ? parseInt(v, 16) : darkFallback
      }
      const PHOS = pick('--phos-text', 0xb9f6c9, 0xb9f6c9)
      const ACC = pick('--acc', 0x63f393, 0x63f393)
      const DIM = pick('--phos-dim', 0x2c5c3f, 0x4a8a62)
      const BG = 0x050905

      const scene = new THREE.Scene()
      scene.background = new THREE.Color(BG)
      const cam = new THREE.PerspectiveCamera(46, host.clientWidth / host.clientHeight, 0.1, 400)
      const ren = new THREE.WebGLRenderer({ antialias: true, alpha: false })
      ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
      ren.setSize(host.clientWidth, host.clientHeight)
      host.appendChild(ren.domElement)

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

      type Built = { update?: (t: number) => void }
      const built: Built = (await buildScene(
        kind, scene, { THREE, col: { PHOS, ACC, DIM } },
      )) as Built

      if (kind === 'monolith') { cam.position.set(9, 6, 13) }
      else if (kind === 'strata') { cam.position.set(11, 8.5, 11.5); ctl.target.set(0, 1.4, 0) }
      else if (kind === 'terrain') { cam.position.set(34, 22, 34); ctl.target.set(0, 2, 0) }
      else if (kind === 'dossier') { cam.position.set(7.5, 6.2, 12.5) }
      else { cam.position.set(10, 7, 12); ctl.target.set(0, 1.6, 0) }

      const ro = new ResizeObserver(() => {
        if (!host.clientWidth || !host.clientHeight) return
        cam.aspect = host.clientWidth / host.clientHeight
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
      setReady(true)

      return () => { /* handled by outer cleanup */
      }
    })()

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      while (host.firstChild) host.removeChild(host.firstChild)
    }
  }, [kind])

  return (
    <div className={'holo' + (ready ? ' on' : '')} aria-hidden="true">
      <div className="holo-head">{HOLO_TITLES[kind]}</div>
      <div className="holo-glass" ref={hostRef} />
      <span className="holo-hint">DRAG ORBIT · WHEEL ZOOM</span>
      {!ready && <span className="holo-ignition">CALIBRATING…</span>}
    </div>
  )
}

const HOLO_TITLES: Record<string, string> = {
  monolith: 'CORE.SLAB — BRAIS',
  strata: 'BLOG.STRATA — LOG STACK',
  terrain: '▮ MMO-AI — CONTOUR WORLD',
  dossier: 'CV.OPENING — DOSSIER',
  beacon: 'MAIL.LISTEN — BEACON',
}

async function buildScene(
  kind: string,
  scene: import('three').Scene,
  ctx: { THREE: typeof import('three'); col: { PHOS: number; ACC: number; DIM: number } },
): Promise<unknown> {
  const { THREE, col } = ctx
  const L = (geo: import('three').BufferGeometry, color: number, opacity = 1) => {
    const s = new THREE.LineSegments(new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity }))
    return s
  }

  if (kind === 'monolith') {
    const g = new THREE.Group()
    g.add(L(new THREE.BoxGeometry(4.4, 7.2, 2.2), col.PHOS))
    const carve = L(new THREE.BoxGeometry(1.4, 5, 0.05), col.ACC, 0.8)
    carve.position.x = 0.35
    g.add(carve)
    const base = L(new THREE.BoxGeometry(7.4, 0.5, 4.6), col.DIM, 0.9)
    base.position.y = -3.9
    g.add(base)
    const ring = L(new THREE.TorusGeometry(6.4, 0.012, 4, 90), col.DIM, 0.7)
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
      const slab = L(new THREE.BoxGeometry(w, 0.55, d), bright ? col.ACC : i % 2 ? col.PHOS : col.DIM, bright ? 0.95 : 0.55)
      slab.position.y = y
      scene.add(slab)
      const fill = L(new THREE.PlaneGeometry(w, d), col.DIM, 0.22)
      fill.rotation.x = -Math.PI / 2
      fill.position.y = y + 0.28
      scene.add(fill)
    })
    const thread = L(new THREE.BoxGeometry(0.02, 9.6, 0.02), col.ACC, 0.6)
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
      new THREE.LineBasicMaterial({ color: col.PHOS, transparent: true, opacity: 0.4 }))
    wire.rotation.x = -Math.PI / 2
    scene.add(wire)
    for (const lv of [-2, 0, 2, 4, 6]) {
      const pl = L(new THREE.PlaneGeometry(G * 1.02, G * 1.02), col.ACC, 0.13)
      pl.rotation.x = -Math.PI / 2
      pl.position.y = lv
      scene.add(pl)
    }
    const mk = new THREE.BufferGeometry()
    mk.setAttribute('position', new THREE.Float32BufferAttribute([8, 6, -6.6, -8, 3.4, 8], 3))
    scene.add(new THREE.Points(mk, new THREE.PointsMaterial({ color: col.ACC, size: 3.4, sizeAttenuation: false })))
    return {}
  }

  if (kind === 'dossier') {
    const doc = new THREE.Group()
    doc.add(L(new THREE.PlaneGeometry(7.6, 10.4), col.PHOS, 0.8))
    const ws = [0.78, 0.6, 0.82, 0.7, 0.5, 0.8, 0.64, 0.72, 0.42]
    for (let i = 0; i < 9; i++) {
      const y = 3.4 - i * 1.05
      const rl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(
        [new THREE.Vector3(-3, y, 0), new THREE.Vector3(-3 + 6 * ws[i], y, 0)]),
        new THREE.LineBasicMaterial({ color: col.DIM, transparent: true, opacity: 0.6 }))
      doc.add(rl)
    }
    const ttl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(
      [new THREE.Vector3(-3, 4.4, 0), new THREE.Vector3(3, 4.4, 0)]),
      new THREE.LineBasicMaterial({ color: col.ACC }))
    doc.add(ttl)
    const stamp = L(new THREE.PlaneGeometry(2.6, 1.1), col.ACC, 0.7)
    stamp.position.set(2, 1, 0.05)
    stamp.rotation.z = -0.13
    doc.add(stamp)
    doc.rotation.x = -0.12
    doc.rotation.y = 0.18
    scene.add(doc)
    return {}
  }

  // beacon
  const dome = L(new THREE.SphereGeometry(3.1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2),
    col.PHOS, 0.5)
  scene.add(dome)
  scene.add(L(new THREE.BoxGeometry(0.09, 5.6, 0.09), col.ACC))
  const rings: import('three').Object3D[] = []
  for (let i = 0; i < 4; i++) {
    const r = L(new THREE.TorusGeometry(3.2, 0.012, 3, 72), col.ACC, 0.1 + i * 0.18)
    r.rotation.x = Math.PI / 2
    r.position.y = 0.06
    r.userData.phase = i * 1.4
    rings.push(r)
    scene.add(r)
  }
  for (const rr of [1.4, 2.2]) {
    const arc = L(new THREE.TorusGeometry(rr, 0.01, 3, 60, Math.PI), col.DIM, 0.75)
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
