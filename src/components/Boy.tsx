import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { prefersReducedMotion } from '../lib/env'
import { SHEET_STAND, WALK, drawFrame, loadSheets } from '../lib/sprites'

/**
 * Jahongir's character, cut out of his own character sheet (public/boy/*.webp).
 * Every pose comes from the same sheet, so sizes share one scale: [width, height] in sheet pixels.
 */
export const POSES = {
  stand: [170, 483],
  walk1: [288, 484],
  walk2: [296, 481],
  push: [387, 394],
  headhand: [221, 492],
  arms: [163, 501],
  crouch: [265, 371],
  sit: [359, 314],
} as const
export type Pose = keyof typeof POSES

export const boySrc = (p: Pose) => `/boy/${p}.webp`

let preloaded = false
export function preloadBoy() {
  if (preloaded || typeof Image === 'undefined') return
  preloaded = true
  for (const p of Object.keys(POSES) as Pose[]) new Image().src = boySrc(p)
}

/** A faint rim light so the black outfit still reads on the black site. */
export const RIM = 'drop-shadow(0 0 1px rgb(255 255 255 / 0.4)) drop-shadow(0 0 14px rgb(255 255 255 / 0.07))'

/**
 * One pose at a given height (px of the standing pose). `idle` adds a slow breathing sway.
 * `poses` + `pose` cross-fades between several poses stacked on the same feet.
 */
export function Boy({
  pose,
  height,
  idle = true,
  rim = true,
  className = '',
  style,
  poses,
}: {
  pose: Pose
  height: number
  idle?: boolean
  rim?: boolean
  className?: string
  style?: CSSProperties
  poses?: Pose[]
}) {
  const unit = height / POSES.stand[1]
  const list = poses ?? [pose]
  const w = Math.max(...list.map((p) => POSES[p][0])) * unit
  const h = Math.max(...list.map((p) => POSES[p][1])) * unit
  // a small hop whenever the pose changes, so the switch reads as a movement, not a cut
  const [hop, setHop] = useState(false)
  useEffect(() => {
    if (prefersReducedMotion()) return
    setHop(true)
    const id = setTimeout(() => setHop(false), 260)
    return () => clearTimeout(id)
  }, [pose])
  return (
    <span
      className={`relative inline-block origin-bottom transition-transform duration-300 ease-out ${className}`}
      style={{ width: w, height: h, transform: hop ? 'translateY(-4%) scale(0.985,1.02)' : 'none', ...style }}
      aria-hidden="true"
    >
      <span className={`absolute inset-0 block origin-bottom ${idle ? 'boy-idle' : ''}`}>
        {list.map((p) => (
          <img
            key={p}
            src={boySrc(p)}
            alt=""
            draggable={false}
            width={POSES[p][0] * unit}
            height={POSES[p][1] * unit}
            className="absolute bottom-0 left-1/2 max-w-none -translate-x-1/2 select-none transition-opacity duration-300"
            style={{ opacity: p === pose ? 1 : 0, filter: rim ? RIM : undefined }}
          />
        ))}
      </span>
    </span>
  )
}

/**
 * Walks across its box frame by frame, using the walk cycle from Jahongir's own drawing sheet
 * (two steps that loop). The head moves forward at an even pace so the stride matches the drawings.
 * Enters on the left, leaves on the right, and comes round again.
 */
export function WalkingBoy({ height, className = '', rim = true }: { height: number; className?: string; rim?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const u = height / SHEET_STAND
    const dpr = Math.min(2, devicePixelRatio || 1)
    let W = 0
    const fit = () => {
      W = cv.clientWidth
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(height * 1.04 * dpr)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(cv)
    const FRAME = 0.075 // seconds per drawing: an unhurried stroll
    const N = WALK.frames.length
    const perFrame = WALK.stride / N // sheet px the head moves per drawing
    const startX = -120 // head starts just off the left edge (sheet px)
    let t = 0
    let last = 0
    let raf = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(cv)
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      if (!visible) return
      if (!prefersReducedMotion()) t += dt / FRAME
      let x = (startX + t * perFrame) * u
      if (x > W + 120 * u) {
        t = 0
        x = startX * u
      }
      const f = WALK.frames[Math.floor(t) % N]
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, height * 1.04)
      drawFrame(ctx, WALK.src, f, x, height * 1.0, u)
    }
    loadSheets().then(() => (raf = requestAnimationFrame(draw)))
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [height])
  return <canvas ref={ref} className={`block w-full ${className}`} style={{ height: height * 1.04, filter: rim ? RIM : undefined }} aria-hidden="true" />
}
