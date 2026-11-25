/**
 * Frame-by-frame animation from Jahongir's own drawing sheet (public/boy/seq/*.webp).
 * Each atlas is one strip of hand-drawn frames. A frame is placed by its anchor:
 * walk frames by the centre of the head (x) and the floor line (y), push frames by the
 * palms (the right edge, where the wall is) and the floor line.
 * All drawings share one scale: a standing figure is 293 sheet pixels tall.
 */

export interface Frame {
  x: number // left of the frame inside the atlas
  w: number
  h: number
  ax: number // anchor x inside the frame
  ay: number // floor line inside the frame
  hx: number // centre of the head (for effects)
  s: number // per-frame scale fix (the sheet's second row is drawn a touch smaller)
}

export const SHEET_STAND = 293

export const WALK = {
  src: '/boy/seq/walk.webp',
  // two steps (one full stride) that loop: frame 11 runs back into frame 0
  frames: [
    { x: 0, w: 136, h: 292, ax: 86.6, ay: 293, hx: 86.9, s: 1 },
    { x: 138, w: 138, h: 293, ax: 91.4, ay: 293, hx: 91.7, s: 1 },
    { x: 278, w: 166, h: 293, ax: 99.8, ay: 293, hx: 100.0, s: 1 },
    { x: 446, w: 157, h: 293, ax: 105.4, ay: 293, hx: 105.7, s: 1 },
    { x: 605, w: 153, h: 293, ax: 100.9, ay: 293, hx: 101.2, s: 1 },
    { x: 760, w: 123, h: 292, ax: 82.5, ay: 293, hx: 82.8, s: 1 },
    { x: 885, w: 142, h: 282, ax: 87.3, ay: 285, hx: 87.4, s: 1.035 },
    { x: 1029, w: 172, h: 283, ax: 102.7, ay: 285, hx: 102.8, s: 1.035 },
    { x: 1203, w: 182, h: 283, ax: 113.6, ay: 284, hx: 113.7, s: 1.035 },
    { x: 1387, w: 163, h: 283, ax: 98.8, ay: 284, hx: 99.0, s: 1.035 },
    { x: 1552, w: 123, h: 284, ax: 78.2, ay: 284, hx: 78.5, s: 1.035 },
    { x: 1677, w: 150, h: 288, ax: 100.0, ay: 285, hx: 100.2, s: 1.035 },
  ] as Frame[],
  stride: 340, // sheet pixels the head travels over the 12 frames
}

export const PUSH = {
  src: '/boy/seq/push.webp',
  // palms on the wall: from just stepped in (0) to the deepest lean (3), feet staying put
  frames: [
    { x: 0, w: 266, h: 302, ax: 264, ay: 299, hx: 195.0, s: 1 },
    { x: 268, w: 284, h: 291, ax: 282, ay: 288, hx: 206.9, s: 1 },
    { x: 554, w: 300, h: 281, ax: 298, ay: 278, hx: 216.9, s: 1 },
    { x: 856, w: 320, h: 281, ax: 318, ay: 278, hx: 235.1, s: 1 },
  ] as Frame[],
}

const images = new Map<string, HTMLImageElement>()
const loading = new Map<string, Promise<void>>()
/** Loads both atlases once; every caller shares the same promise. */
export function loadSheets(): Promise<void> {
  return Promise.all(
    [WALK.src, PUSH.src].map((src) => {
      let p = loading.get(src)
      if (!p) {
        const im = new Image()
        images.set(src, im)
        p = new Promise<void>((res) => {
          im.addEventListener('load', () => res(), { once: true })
          im.addEventListener('error', () => res(), { once: true })
        })
        im.src = src
        loading.set(src, p)
      }
      return p
    }),
  ).then(() => undefined)
}

/** Draw frame `f` of the atlas `src` with its anchor at (x, y), `u` screen px per sheet px. */
export function drawFrame(ctx: CanvasRenderingContext2D, src: string, f: Frame, x: number, y: number, u: number, alpha = 1) {
  const img = images.get(src)
  if (!img || !img.complete || !img.naturalWidth || alpha <= 0) return
  const k = u * f.s
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.drawImage(img, f.x, 0, f.w, f.h, x - f.ax * k, y - f.ay * k, f.w * k, f.h * k)
  ctx.restore()
}
