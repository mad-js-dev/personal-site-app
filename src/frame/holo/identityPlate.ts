
export const IDENTITY_EDGES_URL = new URL('../../assets/identity-edges.png', import.meta.url).href

/** Flat 2D presentation — the edge-map portrait as a plain image (no 3D
 *  scene): white edges on transparent, tinted to the theme color via
 *  source-in compositing. The 3D plate logic stays available for other
 *  views; the main view is just the image. */
export async function buildIdentityFlat(
): Promise<{ canvas: HTMLCanvasElement; repaint: (hex: number) => void; resize: (w: number, h: number) => void }> {
  const mask = new Image()
  await new Promise((res, rej) => { mask.onload = res; mask.onerror = rej; mask.src = IDENTITY_EDGES_URL })
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  let color = 0xb9f6c9
  let w = 1, h = 1
  const draw = () => {
    canvas.width = w; canvas.height = h   // resets the context state
    ctx.clearRect(0, 0, w, h)
    const ar = mask.width / mask.height, ar2 = w / h
    let dw: number, dh: number
    if (ar > ar2) { dh = h; dw = dh * ar } else { dw = w; dh = dw / ar }
    const colorStr = '#' + color.toString(16).padStart(6, '0')
    ctx.save()
    ctx.translate((w - dw) / 2, (h - dh) / 2)
    ctx.scale(dw / mask.width, dh / mask.height)
    // phosphor glow halo, then the crisp core — both tinted after
    ctx.shadowColor = colorStr
    ctx.shadowBlur = 14 * (dh / mask.height)
    ctx.drawImage(mask, 0, 0)
    ctx.shadowBlur = 4 * (dh / mask.height)
    ctx.drawImage(mask, 0, 0)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-in'
    ctx.fillStyle = colorStr
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
    ctx.restore()
  }
  return {
    canvas,
    repaint: (hex: number) => { color = hex; draw() },
    resize: (nw: number, nh: number) => { w = Math.max(1, nw); h = Math.max(1, nh); draw() },
  }
}

