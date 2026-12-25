import { useEffect, useRef, useState } from 'react'
import type { SectionContent, ArtifactItem, HoloKind } from '../content/home'

const HOLO_TITLES: Record<string, string> = {
  identity: 'IDENTITY.SCAN — BRAIS',
  monolith: 'CORE.SLAB — BRAIS',
  strata: 'BLOG.STRATA — POST STACK',
  constellation: 'PORTFOLIO.CONSTELLATION — MAPPED PROJECTS',
  dossier: 'CV.OPENING — DOSSIER',
  relay: 'MAIL.RELAY — OPEN CHANNELS',
}

export function holoHead(content: SectionContent): string {
  return HOLO_TITLES[content.artifact.kind] ?? content.artifact.kind.toUpperCase()
}

type Role = 'phos' | 'acc' | 'dim'
type Palette = Record<Role, number> & { bg: string }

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

/** The holographic artifact — generated FROM the section's content items
 *  (src/content/home.ts). Hover any node for its caption. Colors live in
 *  the theme: role-tagged materials repaint when the knob turns. */
export default function Holo({ content }: { content: SectionContent }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [caption, setCaption] = useState<{ label: string; meta?: string } | null>(null)

  useEffect(() => {
    let dead = false
    let raf = 0
    let mo: MutationObserver | undefined
    setReady(false)
    setCaption(null)
    const host = hostRef.current
    if (!host) return

    /* —— IDENTITY (intro): flat 2D image — no 3D environment, per Brayser —— */
    if (content.artifact.kind === 'identity') {
      void (async () => {
        const { buildIdentityFlat } = await import('./holo/identityPlate')
        if (dead) return
        const flat = await buildIdentityFlat()
        flat.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
        host.appendChild(flat.canvas)
        const root = document.documentElement
        const fit = () => flat.resize(host.clientWidth, host.clientHeight)
        fit()
        mo = new MutationObserver(() => {
          flat.repaint(paletteFrom(root).phos)
        })
        mo.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] })
        const ro = new ResizeObserver(fit)
        ro.observe(host)
        flat.repaint(paletteFrom(root).phos)
        requestAnimationFrame(() => { if (!dead) setReady(true) })
      })()
      return () => {
        dead = true
        mo?.disconnect()
        while (host.firstChild) host.removeChild(host.firstChild)
      }
    }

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
      scene.background = new THREE.Color(palette.bg)
      const cam = new THREE.PerspectiveCamera(46, 1, 0.1, 400)
      const ren = new THREE.WebGLRenderer({ antialias: true, alpha: false })
      ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
      ren.setSize(host.clientWidth || 400, host.clientHeight || 300)
      host.appendChild(ren.domElement)

      const repaint = () => {
        palette = paletteFrom(root)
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
      // identity plate faces the viewer — no camera auto-orbit (that was the
      // perceived slow rotation); other scenes keep the idle orbit
      ctl.autoRotate = content.artifact.kind !== 'identity'
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ctl.autoRotateSpeed = 0.9
      ctl.maxPolarAngle = Math.PI * 0.52
      ren.domElement.addEventListener('webglcontextlost', (e) => {
        e.preventDefault()
        setReady(false)
      }, { once: true })

      mo = new MutationObserver(() => repaint())
      mo.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] })

      const hitList: Array<{ mesh: import('three').Mesh; item: ArtifactItem }> = []
      const ray = new THREE.Raycaster()
      const pointer = new THREE.Vector2()
      let lastLabel: string | null = null
      const onMove = (e: PointerEvent) => {
        const r = ren.domElement.getBoundingClientRect()
        if (!r.width) return
        pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
        ray.setFromCamera(pointer, cam)
        const hits = ray.intersectObjects(hitList.map(h => h.mesh), false)
        const hit = hits.length ? hitList.find(h => h.mesh === hits[0].object)?.item ?? null : null
        const label = hit ? hit.label : null
        if (label !== lastLabel) {
          lastLabel = label
          setCaption(hit ? { label: hit.label, meta: hit.meta } : null)
        }
        ren.domElement.style.cursor = hit ? 'pointer' : 'grab'
      }
      ren.domElement.addEventListener('pointermove', onMove)
      ren.domElement.addEventListener('pointerleave', () => setCaption(null))

      const L = (geo: import('three').BufferGeometry, role: Role, opacity = 1) =>
        new THREE.LineSegments(new THREE.EdgesGeometry(geo),
          bind(new THREE.LineBasicMaterial({ transparent: true, opacity }), role))
      const raw = (mat: import('three').LineBasicMaterial | import('three').PointsMaterial | import('three').MeshBasicMaterial, role: Role) => {
        void bind(mat, role)
        return mat
      }
      const hitProxy = (at: [number, number, number], r: number) => {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(r, 8, 6),
          bind(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.003 }), 'dim'),
        )
        s.position.set(...at)
        return s
      }

      const built = (await dispatchScene(content.artifact.kind, content.artifact.items, THREE, { L, raw, hitProxy }, hitList, scene)) as { update?: (t: number) => void }
      void built
      const camPos: Record<HoloKind, [number, number, number]> = {
        identity: [0, .1, 3.9],
        monolith: [9, 6, 13],
        strata: [11.5, 9, 11.5],
        constellation: [9, 6.4, 11.5],
        dossier: [7.5, 6.2, 12.5],
        relay: [10, 5.6, 11.5],
      }
      cam.position.set(...camPos[content.artifact.kind])
      const targets: Record<HoloKind, [number, number, number]> = {
        identity: [0, .2, 0],
        monolith: [0, 0.4, 0],
        strata: [0, 1.4, 0],
        constellation: [0, 0.4, 0],
        dossier: [0, 0, 0],
        relay: [0, 1.2, 0],
      }
      ctl.target.set(...targets[content.artifact.kind])

      const ro = new ResizeObserver(() => {
        if (!host.clientWidth || !host.clientHeight) return
        cam.aspect = Math.max(0.1, host.clientWidth / Math.max(1, host.clientHeight))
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
  }, [content])

  return (
    <div className={'holo' + (ready ? ' on' : '')} aria-hidden="true">
      <div className="holo-head">{holoHead(content)}</div>
      <div className="holo-glass">
        <div ref={hostRef} className="holo-stage" />
      </div>
      <span className={'holo-caption' + (caption ? ' show' : '')}>
        {caption ? `▮ ${caption.label}${caption.meta ? ' — ' + caption.meta : ''}` : ' '}
      </span>
      <span className="holo-hint">DRAG ORBIT · WHEEL ZOOM · HOVER INFO</span>
      {!ready && <span className="holo-ignition">CALIBRATING…</span>}
    </div>
  )
}

async function dispatchScene(
  kind: HoloKind,
  items: ArtifactItem[],
  THREE: typeof import('three'),
  H: {
    L: (geo: import('three').BufferGeometry, role: Role, opacity?: number) => import('three').Object3D
    raw: (mat: import('three').LineBasicMaterial | import('three').PointsMaterial | import('three').MeshBasicMaterial, role: Role) => import('three').Material
    hitProxy: (at: [number, number, number], r: number) => import('three').Mesh
  },
  hitList: Array<{ mesh: import('three').Mesh; item: ArtifactItem }>,
  scene: import('three').Scene,
): Promise<unknown> {
  return buildScene(kind, items, THREE, H as { L: (geo: import('three').BufferGeometry, role: Role, opacity?: number) => import('three').Object3D; raw: (mat: import('three').LineBasicMaterial | import('three').PointsMaterial, role: Role) => import('three').Material; hitProxy: (at: [number, number, number], r: number) => import('three').Mesh }, hitList, scene)
}

/* scene builders — every node comes from the content model's items ------- */

async function buildScene(
  kind: HoloKind,
  items: ArtifactItem[],
  THREE: typeof import('three'),
  H: {
    L: (geo: import('three').BufferGeometry, role: Role, opacity?: number) => import('three').Object3D
    raw: (mat: import('three').LineBasicMaterial | import('three').PointsMaterial, role: Role) => import('three').Material
    hitProxy: (at: [number, number, number], r: number) => import('three').Mesh
  },
  hitList: Array<{ mesh: import('three').Mesh; item: ArtifactItem }>,
  scene: import('three').Scene,
): Promise<unknown> {
  const { L, raw, hitProxy } = H
  const add = (o: import('three').Object3D) => { scene.add(o); return o }
  const pick = (i: number): ArtifactItem => items[i % items.length]

  if (kind === 'monolith') {
    const g = new THREE.Group()
    g.add(L(new THREE.BoxGeometry(4.4, 7.2, 2.2), 'phos'))
    const carve = L(new THREE.BoxGeometry(1.4, 5, 0.05), 'acc', 0.8)
    carve.position.x = 0.35
    g.add(carve)
    const glyphProxy = hitProxy([0.35, 0.4, 0], 2.7)
    g.add(glyphProxy)
    hitList.push({ mesh: glyphProxy, item: pick(0) })
    items.slice(1).forEach((it, i) => {
      const y = 1.8 - i * 1.4
      const plate = L(new THREE.PlaneGeometry(3.2, 0.75), 'dim', 0.5)
      plate.position.set(-4.6, y, 0.4)
      g.add(plate)
      const p = hitProxy([-4.6, y, 0.4], 1.15)
      g.add(p)
      hitList.push({ mesh: p, item: it })
    })
    const base = L(new THREE.BoxGeometry(7.4, 0.5, 4.6), 'dim', 0.9)
    base.position.y = -3.9
    g.add(base)
    const ring = L(new THREE.TorusGeometry(6.4, 0.012, 4, 90), 'dim', 0.7)
    ring.rotation.x = Math.PI / 2.15
    g.add(ring)
    add(g)
    return {}
  }

  if (kind === 'strata') {
    const n = Math.max(items.length, 1)
    items.forEach((it, i) => {
      const fromTop = n - 1 - i
      const y = -3.0 + fromTop * 2.1
      const slab = L(
        new THREE.BoxGeometry(5.4 - fromTop * 0.5, 0.55, 3.4 - fromTop * 0.28),
        it.bright ? 'acc' : i % 2 ? 'phos' : 'dim', it.bright ? 0.95 : 0.55)
      slab.position.y = y
      add(slab)
      const proxy = hitProxy([0, y, 0], 1.9)
      add(proxy)
      hitList.push({ mesh: proxy, item: it })
    })
    const thread = L(new THREE.BoxGeometry(0.02, 2.1 * n, 0.02), 'acc', 0.6)
    thread.position.y = (2.1 * n) / 2 - 3.2
    add(thread)
    return {}
  }

  if (kind === 'constellation') {
    const anchors: Array<[number, number, number]> = [
      [4.4, 1.6, -1.4], [-3.6, 2.4, 1.2], [1.4, -1.8, 2.6], [-1.4, 3.4, -2.2],
    ]
    items.forEach((it, i) => {
      const at = anchors[i % anchors.length]
      const node = new THREE.Group()
      node.position.set(...at)
      if (it.shape === 'terrain') {
        const G = 18
        const geo = new THREE.PlaneGeometry(4.4, 4.4, G, G)
        const p = geo.attributes.position
        for (let k = 0; k < p.count; k++) {
          const x = p.getX(k); const y = p.getY(k)
          p.setZ(k, 1.1 * Math.sin(x * 0.5) * Math.cos(y * 0.4) + 0.6 * Math.sin(x + y))
        }
        const w = new THREE.LineSegments(new THREE.WireframeGeometry(geo),
          raw(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5 }), 'phos'))
        w.rotation.x = -Math.PI / 2
        node.add(w)
      } else if (it.shape === 'crate') {
        node.add(L(new THREE.BoxGeometry(2.6, 1.7, 1.9), it.bright ? 'acc' : 'phos', 0.75))
        const lid = L(new THREE.PlaneGeometry(2.62, 1.92), 'dim', 0.3)
        lid.rotation.x = -Math.PI / 2
        lid.position.y = 0.86
        node.add(lid)
      } else if (it.shape === 'grid') {
        for (let col = 0; col < 4; col++) {
          const c = L(new THREE.PlaneGeometry(0.8, 2.2), 'phos', 0.4)
          c.rotation.x = -Math.PI / 2
          c.position.set(-1.35 + col * 0.9, 0, 0)
          node.add(c)
        }
      } else if (it.shape === 'page') {
        const pg = L(new THREE.PlaneGeometry(1.9, 2.7), 'phos', 0.7)
        pg.rotation.y = 0.24
        node.add(pg)
      }
      const proxy = hitProxy([0, 0, 0], 2.2)
      node.add(proxy)
      hitList.push({ mesh: proxy, item: it })
      add(node)
    })
    for (let i = 0; i + 1 < anchors.length; i++) {
      add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(
          [new THREE.Vector3(...anchors[i]), new THREE.Vector3(...anchors[i + 1])]),
        raw(new THREE.LineBasicMaterial({ transparent: true, opacity: 0.28 }), 'dim')))
    }
    return {}
  }

  if (kind === 'dossier') {
    const doc = new THREE.Group()
    doc.add(L(new THREE.PlaneGeometry(7.6, 10.4), 'phos', 0.8))
    items.forEach((it, i) => {
      const y = 3.4 - i * 1.05
      const w = it.bright ? 0.42 : [0.82, 0.66, 0.78, 0.56][i % 4]
      doc.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(
        [new THREE.Vector3(-3, y, 0), new THREE.Vector3(-3 + 6 * w, y, 0)]),
        raw(new THREE.LineBasicMaterial({ transparent: true, opacity: it.bright ? 0.85 : 0.6 }), it.bright ? 'acc' : 'dim')))
      const proxy = hitProxy([-3 + 3 * w, y, 0.05], 0.8)
      doc.add(proxy)
      hitList.push({ mesh: proxy, item: it })
    })
    const stamp = L(new THREE.PlaneGeometry(2.6, 1.1), 'acc', 0.7)
    stamp.position.set(2, 1.35, 0.05)
    stamp.rotation.z = -0.13
    doc.add(stamp)
    doc.rotation.x = -0.12
    doc.rotation.y = 0.18
    add(doc)
    return {}
  }

  // relay — one orbiting envelope per channel around the drop box
  const drop = L(new THREE.BoxGeometry(2.2, 1.5, 2.2), 'phos', 0.85)
  drop.position.y = 0.4
  add(drop)
  const dropProxy = hitProxy([0, 0.4, 0], 1.9)
  add(dropProxy)
  hitList.push({ mesh: dropProxy, item: pick(0) })
  const orbiters: Array<{ o: import('three').Object3D; r: number; y: number; ang: number; sp: number }> = []
  items.forEach((it, i) => {
    if (i === 0) return
    const holder = new THREE.Group()
    holder.add(L(new THREE.BoxGeometry(1.15, 0.85, 0.12), it.bright ? 'acc' : 'phos', 0.75))
    const flap = L(new THREE.BoxGeometry(1.17, 0.05, 0.14), 'acc', 0.9)
    flap.position.y = 0.3
    holder.add(flap)
    const proxy = hitProxy([0, 0, 0], 0.95)
    holder.add(proxy)
    hitList.push({ mesh: proxy, item: it })
    orbiters.push({ o: holder, r: 4.6, y: 2.4 + (i % 2) * 0.9, ang: (i / items.length) * Math.PI * 2, sp: 0.24 + i * 0.045 })
    add(holder)
  })
  const rings: Array<{ o: import('three').Object3D; phase: number }> = []
  for (let i = 0; i < 3; i++) {
    const r = L(new THREE.TorusGeometry(3.4, 0.01, 3, 72), 'acc', 0.16)
    r.rotation.x = Math.PI / 2
    r.position.y = 0.1
    rings.push({ o: r, phase: i * 1.45 })
    add(r)
  }
  return {
    update: (t: number) => {
      for (const { o, r, y, ang, sp } of orbiters) {
        const a = ang + t * sp
        o.position.set(Math.cos(a) * r, y + Math.sin(t * 0.7 + a) * 0.28, Math.sin(a) * r)
      }
      for (const { o, phase } of rings) {
        const p = ((t * 0.34 + phase) % 1) as number
        o.scale.setScalar(1 + p * 2.6)
        const m = (o as import('three').Line).material as import('three').LineBasicMaterial
        m.opacity = (1 - p) * 0.45
      }
    },
  }
}
