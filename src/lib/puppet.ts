/**
 * Cut-out puppet animation for Jahongir's character.
 *
 * The character sheet only has still drawings, so each drawing is rigged like a paper puppet:
 * the legs are clipped out of the image and rotated at the hip, the shins are clipped again and
 * bent at the knee, and the body is drawn last on top so the joints stay hidden under the hoodie.
 *
 * Walking blends two stride drawings: from one contact pose the legs swing to the passing pose,
 * the drawing switches, and the other leg swings out to the next contact. The standing foot is
 * pinned to the ground, so the body moves forward exactly as far as the legs carry it (no sliding)
 * and bobs up as the legs pass under the hips.
 */

type P = [number, number]

interface Leg {
  poly: P[] // the whole leg, in sprite pixels
  hip: P
  knee: P
  ankle: P
}
export interface Rig {
  src: string
  w: number
  h: number
  cut: number // the body is drawn above this line, the legs below it
  back: Leg
  front: Leg
}

export const RIGS = {
  // stride drawings, facing right. walk2: far leg back, near leg forward. walk1: the other way round.
  walk2: {
    src: '/boy/walk2.webp',
    w: 296,
    h: 481,
    cut: 268,
    back: { poly: [[118, 238], [150, 238], [146, 300], [140, 400], [128, 481], [0, 481], [0, 340], [70, 290]], hip: [150, 268], knee: [95, 356], ankle: [62, 440] },
    front: { poly: [[150, 238], [222, 238], [232, 300], [296, 330], [296, 481], [128, 481], [140, 400], [146, 300]], hip: [150, 268], knee: [195, 362], ankle: [225, 445] },
  },
  walk1: {
    src: '/boy/walk1.webp',
    w: 288,
    h: 484,
    cut: 268,
    back: { poly: [[0, 236], [137, 236], [133, 300], [126, 400], [118, 484], [0, 484]], hip: [138, 268], knee: [88, 364], ankle: [58, 440] },
    front: { poly: [[137, 236], [288, 236], [288, 484], [118, 484], [126, 400], [133, 300]], hip: [138, 268], knee: [198, 362], ankle: [215, 445] },
  },
  // palms flat on a wall at the right edge
  push: {
    src: '/boy/push.webp',
    w: 387,
    h: 394,
    cut: 226,
    back: { poly: [[0, 196], [214, 196], [205, 260], [150, 330], [150, 394], [0, 394]], hip: [206, 226], knee: [132, 288], ankle: [76, 346] },
    front: { poly: [[214, 196], [387, 196], [387, 394], [150, 394], [150, 330], [205, 260]], hip: [222, 226], knee: [292, 262], ankle: [250, 346] },
  },
} satisfies Record<string, Rig>
export type RigName = keyof typeof RIGS

const images = new Map<string, HTMLImageElement>()
export function loadRigs(): Promise<void> {
  return Promise.all(
    Object.values(RIGS).map(
      (r) =>
        new Promise<void>((res) => {
          if (images.get(r.src)?.complete) return res()
          const im = new Image()
          im.onload = () => res()
          im.onerror = () => res()
          im.src = r.src
          images.set(r.src, im)
        }),
    ),
  ).then(() => undefined)
}

const rad = (d: number) => (d * Math.PI) / 180
/** Lean of a leg from straight down, in degrees, positive = foot forward (to the right). */
const lean = (l: Leg) => (Math.atan2(l.ankle[0] - l.hip[0], l.ankle[1] - l.hip[1]) * 180) / Math.PI
/** Rotation (canvas, clockwise positive) that turns a leg from its drawn lean to `target`. */
const turnTo = (l: Leg, target: number) => lean(l) - target

/** Where a point ends up after rotating it by `deg` around `c`. */
function rot(p: P, c: P, deg: number): P {
  const a = rad(deg)
  const x = p[0] - c[0]
  const y = p[1] - c[1]
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]
}

export interface Pose {
  rig: RigName
  back: number // hip rotation of the far leg (deg)
  front: number
  backKnee: number // knee bend: positive swings the foot backwards
  frontKnee: number
  body: number // whole-figure tilt around the hips
}

/** Ankle position in sprite pixels for a posed leg (knee bend ignored: only used for the planted leg). */
export function ankleOf(pose: Pose, which: 'back' | 'front'): P {
  const leg = RIGS[pose.rig][which]
  return rot(leg.ankle, leg.hip, pose[which])
}

function polyPath(ctx: CanvasRenderingContext2D, pts: P[]) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
}

/**
 * Draw a posed rig. (x, y) is where the sprite's top-left corner goes, `u` is pixels per sprite pixel.
 */
export function drawPose(ctx: CanvasRenderingContext2D, pose: Pose, x: number, y: number, u: number, alpha = 1) {
  const rig = RIGS[pose.rig]
  const img = images.get(rig.src)
  if (!img || !img.complete || !img.naturalWidth || alpha <= 0) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.scale(u, u)
  // tilt the whole figure around the middle of the hips
  const hx = (rig.back.hip[0] + rig.front.hip[0]) / 2
  const hy = rig.back.hip[1]
  ctx.translate(hx, hy)
  ctx.rotate(rad(pose.body))
  ctx.translate(-hx, -hy)

  const leg = (l: Leg, hipDeg: number, kneeDeg: number) => {
    ctx.save()
    ctx.translate(l.hip[0], l.hip[1])
    ctx.rotate(rad(hipDeg))
    ctx.translate(-l.hip[0], -l.hip[1])
    // thigh
    ctx.save()
    polyPath(ctx, l.poly)
    ctx.clip()
    ctx.beginPath()
    ctx.rect(0, 0, rig.w, l.knee[1] + 7)
    ctx.clip()
    ctx.drawImage(img, 0, 0)
    ctx.restore()
    // shin and shoe, bent at the knee
    ctx.save()
    ctx.translate(l.knee[0], l.knee[1])
    ctx.rotate(rad(kneeDeg))
    ctx.translate(-l.knee[0], -l.knee[1])
    polyPath(ctx, l.poly)
    ctx.clip()
    ctx.beginPath()
    ctx.rect(0, l.knee[1] - 7, rig.w, rig.h)
    ctx.clip()
    ctx.drawImage(img, 0, 0)
    ctx.restore()
    ctx.restore()
  }
  leg(rig.back, pose.back, pose.backKnee)
  leg(rig.front, pose.front, pose.frontKnee)
  // body on top, hiding the hip joints
  ctx.beginPath()
  ctx.rect(0, 0, rig.w, rig.cut)
  ctx.clip()
  ctx.drawImage(img, 0, 0)
  ctx.restore()
}

/* ------------------------------------------------------------------ walking */

// mostly even, with a touch of ease so each step has a little weight to it
const easeInOut = (k: number) => 0.8 * k + 0.2 * (0.5 - 0.5 * Math.cos(Math.PI * k))

/**
 * The pose at walk phase `t` (one unit = one step, i.e. half a stride).
 * Even steps use walk2 (contact → passing), odd steps use walk1 (passing → contact).
 */
export function walkPose(t: number): { pose: Pose; stance: 'back' | 'front' } {
  const step = Math.floor(t)
  const h = t - step
  const A = RIGS.walk2
  const B = RIGS.walk1
  // the swinging knee is most bent as it passes under the hips
  const swingProgress = step % 2 === 0 ? h / 2 : 0.5 + h / 2
  const knee = 24 * Math.sin(Math.PI * swingProgress)
  if (step % 2 === 0) {
    // walk2: far leg swings from behind to under the hips, near leg is planted and rolls back to vertical
    const k = easeInOut(h)
    return {
      pose: { rig: 'walk2', back: turnTo(A.back, lean(A.back) * (1 - k)), front: turnTo(A.front, lean(A.front) * (1 - k)), backKnee: knee, frontKnee: 0, body: 1.2 * Math.sin(Math.PI * h) },
      stance: 'front',
    }
  }
  // walk1: the swinging leg (now the near/front one) reaches forward, the planted one goes back
  const k = easeInOut(h)
  return {
    pose: { rig: 'walk1', back: turnTo(B.back, lean(B.back) * k), front: turnTo(B.front, lean(B.front) * k), backKnee: 0, frontKnee: knee, body: 1.2 * Math.sin(Math.PI * (1 - h)) },
    stance: 'back',
  }
}

/** A walker that keeps its standing foot pinned to the ground and moves forward as the legs carry it. */
export class Walk {
  t = 0
  /** world x of the planted ankle, in sprite pixels (multiply by u for screen) */
  plant = 0
  constructor(startPlant = 0) {
    this.plant = startPlant
  }
  /** Advance by `steps` (fractional). */
  advance(steps: number) {
    const before = this.t
    this.t += steps
    // crossing into a new even step: the foot that just landed becomes the planted one
    for (let s = Math.floor(before) + 1; s <= Math.floor(this.t); s++) {
      if (s % 2 === 0) {
        // end of a walk1 step: weight moves from walk1's back foot to its front foot
        const end = walkPose(s - 1e-6).pose
        const backA = ankleOf(end, 'back')
        const frontA = ankleOf(end, 'front')
        this.plant += frontA[0] - backA[0]
      }
    }
  }
  /** Sprite top-left (in sprite pixels) so the planted ankle sits at (plant, groundAnkleY). */
  frame(groundAnkleY: number) {
    const { pose, stance } = walkPose(this.t)
    const a = ankleOf(pose, stance)
    return { pose, x: this.plant - a[0], y: groundAnkleY - a[1] }
  }
}

/** A fresh walker at phase `t`, whose first planted ankle was at `plant0` (sprite pixels). */
export function walkAt(plant0: number, t: number) {
  const w = new Walk(plant0)
  w.advance(t)
  return w
}

/** Sprite-pixel distance covered by `steps` steps (for planning an entrance). */
export function walkDistance(steps: number) {
  const w = new Walk(0)
  const start = w.frame(0).x
  w.advance(steps)
  return w.frame(0).x - start
}
