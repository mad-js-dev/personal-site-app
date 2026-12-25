import type { ArtifactItem } from '../../content/home'

export type Role = 'phos' | 'acc' | 'dim'

export const IDENTITY_PHOTO_URL = new URL('../../assets/identity-photo.png', import.meta.url).href

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = () => rej(new Error('identity photo failed to load'))
    img.src = src
  })

/** Sobel edge-map portrait — WHITE edges on TRANSPARENT, tinted at paint
 *  time by the theme material color. Sharp pass: adaptive stretch, unsharp
 *  luminance, multi-scale sobel, local-max thinning, percentile normalize. */
function buildEdgePortrait(img: HTMLImageElement): HTMLCanvasElement {
  const CW = 720, CH = 900
  const c = document.createElement('canvas')
  c.width = CW; c.height = CH
  const x2 = c.getContext('2d')!
  const sx = 832 * .10, sy = 1248 * .02, sw = 832 * .76, sh = 1248 * .42
  x2.drawImage(img, sx, sy, sw, sh, 0, 0, CW, CH)
  const src = x2.getImageData(0, 0, CW, CH)
  const N = CW * CH
  const lum = new Float32Array(N)
  for (let i = 0; i < N; i++)
    lum[i] = (.299 * src.data[i*4] + .587 * src.data[i*4+1] + .114 * src.data[i*4+2]) / 255

  {
    const s = [...lum].sort((a, b) => a - b)
    const lo = s[Math.floor(N * .04)], hi = s[Math.floor(N * .96)]
    for (let i = 0; i < N; i++) lum[i] = Math.min(1, Math.max(0, (lum[i] - lo) / Math.max(.0001, hi - lo)))
  }
  const LOCAL = 9
  const lblur = new Float32Array(N)
  {
    const tmp = new Float32Array(N)
    for (let y = 0; y < CH; y++) {
      let acc = 0
      for (let x = 0; x < CW; x++) {
        acc += lum[y * CW + x]
        if (x >= LOCAL) acc -= lum[y * CW + x - LOCAL]
        tmp[y * CW + x] = acc / Math.min(LOCAL, x + 1)
      }
    }
    for (let x = 0; x < CW; x++) {
      let acc = 0
      for (let y = 0; y < CH; y++) {
        acc += tmp[y * CW + x]
        if (y >= LOCAL) acc -= tmp[(y - LOCAL) * CW + x]
        lblur[x * CH + y] = acc / Math.min(LOCAL, y + 1)
      }
    }
  }
  const detail = new Float32Array(N)
  for (let i = 0; i < N; i++) detail[i] = Math.min(1, Math.max(0, .5 + (lum[i] - lblur[i]) * 2.6))

  const sobelAt = (f: Float32Array, x: number, y: number) => {
    const at = (xx: number, yy: number) =>
      f[Math.min(CW - 1, Math.max(0, yy)) * CW + Math.min(CW - 1, Math.max(0, xx))]
    const gx = -at(x-1,y-1) - 2*at(x-1,y) - at(x-1,y+1) + at(x+1,y-1) + 2*at(x+1,y) + at(x+1,y+1)
    const gy = -at(x-1,y-1) - 2*at(x,y-1) - at(x+1,y-1) + at(x-1,y+1) + 2*at(x,y+1) + at(x+1,y+1)
    return Math.hypot(gx, gy)
  }
  const coarse = new Float32Array(N)
  {
    const tmp = new Float32Array(N)
    for (let y = 0; y < CH; y++) {
      let acc = 0
      for (let x = 0; x < CW; x++) {
        acc += detail[y * CW + x]
        if (x >= 3) acc -= detail[y * CW + x - 3]
        tmp[y * CW + x] = acc / Math.min(3, x + 1)
      }
    }
    for (let x = 0; x < CW; x++) {
      let acc = 0
      for (let y = 0; y < CH; y++) {
        acc += tmp[y * CW + x]
        if (y >= 3) acc -= tmp[(y - 3) * CW + x]
        coarse[x * CH + y] = acc / Math.min(3, y + 1)
      }
    }
  }
  const mag = new Float32Array(N)
  for (let y = 1; y < CH - 1; y++) {
    for (let x = 1; x < CW - 1; x++) {
      const fine = sobelAt(detail, x, y)
      mag[y * CW + x] = fine + sobelAt(coarse, x, y) * .5
    }
  }
  {
    const sorted = [...mag].sort((a, b) => b - a)
    const scale = Math.max(.001, sorted[Math.floor(N * .03)])
    for (let i = 0; i < N; i++) mag[i] = Math.min(1, mag[i] / scale)
  }

  const clear = document.createElement('canvas')
  clear.width = CW; clear.height = CH
  const cx = clear.getContext('2d')!
  const out = cx.createImageData(CW, CH)
  const d = out.data
  const isMax = (x: number, y: number) => {
    const i = y * CW + x
    return mag[i] >= mag[i - 1] && mag[i] >= mag[i + 1]
  }
  for (let y = 1; y < CH - 1; y++) {
    for (let x = 1; x < CW - 1; x++) {
      const i = y * CW + x
      if (!isMax(x, y) || mag[i] < .18) continue
      const g = Math.pow(mag[i], 1.35)
      const core = Math.min(1, g * 1.35)
      const halo = Math.min(1, g * .55)
      const a = Math.min(1, 0.28 + core + halo * .75)
      d[i*4] = 255
      d[i*4+1] = 255
      d[i*4+2] = 255
      d[i*4+3] = Math.round(255 * a)
    }
  }
  cx.putImageData(out, 0, 0)
  return clear
}

/** whois record card — WHITE on transparent (theme tint at paint time) */
function buildRecordCard(items: ArtifactItem[]): HTMLCanvasElement {
  const CW = 720, CH = 900
  const c = document.createElement('canvas')
  c.width = CW; c.height = CH
  const x = c.getContext('2d')!
  x.clearRect(0, 0, CW, CH)
  const rows: Array<[string, string, boolean]> = items.map(it =>
    [it.label.toUpperCase(), it.meta ?? '', !!it.bright])
  let y = 78
  x.textBaseline = 'alphabetic'
  for (const [k, v, bright] of rows) {
    if (k === 'READY') continue
    x.font = "13px 'JetBrains Mono', monospace"
    x.fillStyle = `rgba(255,255,255,${bright ? .5 : .34})`
    x.fillText(k, 46, y)
    x.font = "20px 'JetBrains Mono', monospace"
    x.fillStyle = `rgba(255,255,255,${bright ? 1 : .82})`
    x.fillText(v, 46, y + 30)
    y += 44
    x.strokeStyle = 'rgba(255,255,255,0.18)'
    x.beginPath(); x.moveTo(40, y - 6); x.lineTo(CW - 40, y - 6); x.stroke()
    y += 26
  }
  const ready = rows.find(r => r[0] === 'READY')
  if (ready) {
    x.strokeStyle = 'rgba(255,255,255,0.85)'
    x.lineWidth = 2.4
    x.strokeRect(CW - 250, CH - 230, 200, 64)
    x.font = "26px 'JetBrains Mono', monospace"
    x.fillStyle = 'rgba(255,255,255,0.95)'
    x.fillText(ready[0], CW - 236, CH - 186)
    x.font = "12px 'JetBrains Mono', monospace"
    x.fillStyle = 'rgba(255,255,255,0.5)'
    x.fillText(ready[1], CW - 236, CH - 160)
  }
  x.fillStyle = 'rgba(255,255,255,0.95)'
  x.fillRect(40, CH - 96, 12, 26)
  return c
}

export async function buildIdentityPlate(
  items: ArtifactItem[],
  THREE: typeof import('three'),
  H: {
    raw: (mat: import('three').LineBasicMaterial | import('three').PointsMaterial | import('three').MeshBasicMaterial, role: Role) => import('three').Material
    hitProxy: (at: [number, number, number], r: number) => import('three').Mesh
  },
  hitList: Array<{ mesh: import('three').Mesh; item: ArtifactItem }>,
  scene: import('three').Scene,
): Promise<{ update: (t: number) => void }> {
  const { raw } = H
  const img = await loadImage(IDENTITY_PHOTO_URL)
  const edgeCanvas = buildEdgePortrait(img)
  const cardCanvas = buildRecordCard(([

    { label: 'NAME', meta: 'brais', bright: true },
    { label: 'ROLE', meta: 'software builder' },
    { label: 'STACK', meta: 'vue3 · ts · design-systems' },
    { label: 'SPAN', meta: '2007 → now' },
    { label: 'NOW', meta: 'games · AI tools' },
    { label: 'LOC', meta: 'UTC-3 · remote ok' },
    { label: 'STATUS', meta: 'open to work', bright: true },
    { label: 'READY', meta: 'print-ready rev', bright: true },
  ] as unknown as ArtifactItem[]))

  const texEdge = new THREE.CanvasTexture(edgeCanvas)
  const texCard = new THREE.CanvasTexture(cardCanvas)
  texEdge.colorSpace = THREE.SRGBColorSpace
  texCard.colorSpace = THREE.SRGBColorSpace
  texEdge.anisotropy = 4
  texCard.anisotropy = 4

  const group = new THREE.Group()
  const geo = new THREE.PlaneGeometry(1.9, 2.85)

  const frontMat = raw(new THREE.MeshBasicMaterial({ map: texEdge, transparent: true, depthWrite: false }), 'phos')
  const backMat = raw(new THREE.MeshBasicMaterial({ map: texCard, transparent: true, depthWrite: false }), 'phos')
  const front = new THREE.Mesh(geo, frontMat)
  const back = new THREE.Mesh(geo, backMat)
  back.rotation.y = Math.PI
  back.position.z = -0.01
  group.add(front, back)

  const backing = new THREE.Mesh(geo.clone(), new THREE.MeshBasicMaterial({ color: 0x07130b }))
  backing.position.z = -0.02
  group.add(backing)

  const frameMat = new THREE.LineBasicMaterial({ transparent: true, opacity: .85 })
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), raw(frameMat, 'acc')))
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, .035, 72),
    new THREE.MeshBasicMaterial({ color: 0x0d2015 }))
  disc.position.y = -1.85
  group.add(disc)
  const discRing = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.TorusGeometry(1.16, .008, 3, 72)),
    raw(new THREE.LineBasicMaterial({ transparent: true, opacity: .8 }), 'acc'))
  discRing.rotation.x = Math.PI / 2
  discRing.position.y = -1.82
  group.add(discRing)
  const orbitRing = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.TorusGeometry(1.5, .012, 3, 80)),
    raw(new THREE.LineBasicMaterial({ transparent: true, opacity: .55 }), 'dim'))
  orbitRing.rotation.x = Math.PI / 2.06
  orbitRing.position.y = -.2
  group.add(orbitRing)

  const plateProxy = H.hitProxy([0, 0, 0], 2.1)
  group.add(plateProxy)
  hitList.push({ mesh: plateProxy, item: items[0] })

  scene.add(group)

  return {
    update: (t: number) => {
      group.rotation.y = -0.62 + ((t * (Math.PI * 2) / 11) % (Math.PI * 2)) + Math.sin(t * .4) * .04
      group.position.y = Math.sin(t * .9) * .035
      orbitRing.rotation.z = t * .32
    },
  }
}

