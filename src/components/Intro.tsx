import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { sfx } from '../lib/sound'
import { RIGS, Walk, drawPose, loadRigs, walkAt, type Pose } from '../lib/puppet'

/** The word the wall uncovers. */
export const INTRO_WORD = 'zrVrix'

/**
 * Opening scene. A black wall covers most of the screen. Jahongir's character walks in from the left
 * (real steps: legs swing at the hips, knees bend, the standing foot stays planted), puts both palms
 * on the wall and shoves it off to the right in three pushes, taking little steps as it gives way,
 * then walks off after it. The word holds, and the site drops over it from the top.
 * Click, tap or press a key to skip.
 */
export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { t } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const done = useRef(false)

  useEffect(() => {
    const el = root.current
    const cv = canvas.current
    if (!el || !cv) return
    const ctx = cv.getContext('2d')
    const finish = () => {
      if (done.current) return
      done.current = true
      onDone()
    }
    // the site comes down from the top like a curtain over the word
    const leave = (ms = 700) => {
      onReveal()
      el.style.transition = `clip-path ${ms}ms cubic-bezier(0.7,0,0.2,1)`
      el.style.clipPath = 'inset(100% 0 0 0)'
      setTimeout(finish, ms)
    }
    if (prefersReducedMotion() || !ctx) {
      if (wall.current) wall.current.style.transform = 'translateX(110vw)'
      const id = setTimeout(() => leave(400), 900)
      return () => clearTimeout(id)
    }

    let raf = 0
    let ended = false
    let W = innerWidth
    let H = innerHeight
    const dpr = Math.min(2, devicePixelRatio || 1)
    const fit = () => {
      W = innerWidth
      H = innerHeight
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
    }
    fit()
    addEventListener('resize', fit)

    // one scale for every drawing (they come from the same sheet): standing height = 46% of the screen
    const u = () => (H * 0.46) / 483
    const ground = () => H * 0.76 // where the ankles meet the floor
    const push = RIGS.push

    // ---- timeline (seconds)
    const STEP = 0.27 // one step while walking in
    const IN_STEPS = 4 // even, so he ends on walk2's contact pose with the front foot planted
    const T_IN = STEP * IN_STEPS
    const T_GRAB = 0.18 // hands go from walking to flat on the wall
    const P0 = T_IN + T_GRAB // push starts
    const T_OUT_STEP = 0.24
    const REL_T = 2.55 // the last shove: the wall flies off on its own and he lets go here
    // the wall starts a little open, wide enough to show him walking in
    const e0 = () => Math.max(W * 0.24, push.w * u() * 1.12)
    // wall edge during the push (seconds since the push started → share of the way from e0 to off-screen)
    const KEYS: [number, number][] = [
      [0, 0],
      [0.25, 0.03],
      [0.55, 0.13],
      [0.95, 0.16],
      [1.2, 0.36],
      [1.4, 0.45],
      [2.15, 0.48],
      [2.35, 0.53],
      [2.55, 0.6],
      [2.75, 0.76],
      [2.95, 1.08],
    ]
    const PUSH_T = KEYS[KEYS.length - 1][0]
    const edgeAt = (s: number) => {
      const lerp = (v: number) => e0() + v * (W * 1.08 - e0())
      if (s <= 0) return e0()
      for (let i = 1; i < KEYS.length; i++) {
        const [t1, v1] = KEYS[i]
        const [t0, v0] = KEYS[i - 1]
        if (s <= t1) {
          const k = (s - t0) / (t1 - t0)
          return lerp(v0 + (v1 - v0) * (k * k * (3 - 2 * k)))
        }
      }
      return lerp(KEYS[KEYS.length - 1][1])
    }

    // walking in: plan the start so that his last planted front foot is exactly where the push
    // drawing's front foot stands with its palms on the wall (so the switch is a cut, not a slide)
    let inPlant = 0
    let planned = false
    const plan = () => {
      const probe = new Walk(0)
      probe.advance(IN_STEPS)
      const want = e0() / u() - push.w + push.front.ankle[0]
      inPlant = want - probe.plant
      planned = true
    }

    // pushing: little steps as the wall gives, a trembling strain while it won't
    let stepAcc = 0
    let lastEdge = 0
    const pushPose = (dx: number, dt: number, s: number): { pose: Pose; shake: number } => {
      const moving = dx > 0.6
      if (moving) stepAcc += dx / u() / 46
      else if (stepAcc % 1 > 0.001) stepAcc = Math.min(Math.floor(stepAcc) + 1, stepAcc + dt * 3) // finish the step, then plant
      const n = Math.floor(stepAcc)
      const k = Math.sin(Math.PI * (stepAcc - n))
      const frontStep = n % 2 === 0
      const strain = moving ? 0 : 1
      return {
        pose: {
          rig: 'push',
          front: frontStep ? -15 * k : 0,
          frontKnee: frontStep ? 24 * k : 0,
          back: frontStep ? 0 : -9 * k,
          backKnee: frontStep ? 0 : 22 * k,
          body: strain * Math.sin(s * 23) * 0.5 - (moving ? 1.2 : 0),
        },
        shake: strain * Math.sin(s * 71) * 1.3,
      }
    }

    // walking out after the wall
    let outPlant = 0
    let outStarted = false
    let lastPush: Pose = { rig: 'push', back: 0, front: 0, backKnee: 0, frontKnee: 0, body: 0 }
    let gone = 0 // when he has walked off the right edge

    let start = 0
    let last = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!start) {
        start = now
        last = now
      }
      const s = (now - start) / 1000
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!planned) plan()
      const U = u()
      const G = ground()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)

      // the wall creaks open a little first, just enough for him to walk in
      let wallX = e0() * (1 - (1 - Math.min(1, s / 0.3)) ** 3)
      if (s < T_IN) {
        // walking in
        const f = walkAt(inPlant, s / STEP).frame(G / U)
        drawPose(ctx, f.pose, f.x * U, f.y * U, U)
      } else if (s < P0) {
        // last stride lands and the hands come up onto the wall: cross-fade into the push drawing
        // one cut to the push drawing (same planted front foot), then he leans his weight in
        wallX = e0()
        const k = (s - T_IN) / T_GRAB
        drawPose(ctx, { rig: 'push', back: 0, front: 0, backKnee: 0, frontKnee: 0, body: -3 * (1 - k) * (1 - k) }, wallX - push.w * U, G - push.back.ankle[1] * U, U)
      } else if (s < P0 + REL_T) {
        const ps = s - P0
        wallX = edgeAt(ps)
        const dx = wallX - (lastEdge || wallX)
        lastEdge = wallX
        const { pose, shake } = pushPose(dx, dt, ps)
        lastPush = pose
        drawPose(ctx, pose, wallX - push.w * U + shake, G - push.back.ankle[1] * U, U)
      } else if (s < P0 + REL_T + 0.14) {
        // he lets go: the wall slides away on its own and he tips forward after it
        const ps = s - P0
        wallX = edgeAt(ps)
        const k = (s - P0 - REL_T) / 0.14
        drawPose(ctx, { ...lastPush, body: 2.5 * k }, edgeAt(REL_T) - push.w * U, G - push.back.ankle[1] * U, U)
      } else {
        // and walks off across the scene after it
        const ps = s - P0
        wallX = ps < PUSH_T ? edgeAt(ps) : W * 1.3
        const os = s - P0 - REL_T - 0.14
        if (!outStarted) {
          outStarted = true
          outPlant = (edgeAt(REL_T) - push.w * U) / U + push.front.ankle[0]
        }
        const f = walkAt(outPlant, os / T_OUT_STEP).frame(G / U)
        drawPose(ctx, f.pose, f.x * U, f.y * U, U)
        if (f.x * U > W + 10 && !gone) gone = s
      }
      if (wall.current) wall.current.style.transform = `translateX(${wallX.toFixed(1)}px)`

      if (gone && s >= Math.max(gone + 0.15, P0 + PUSH_T) && !ended) {
        ended = true
        cancelAnimationFrame(raf)
        ctx.clearRect(0, 0, W, H)
        // the word holds on its own for a moment, then the site drops over it
        setTimeout(() => leave(700), 900)
      }
    }
    let kick = 0
    loadRigs().then(() => {
      if (ended) return
      kick = window.setTimeout(() => {
        sfx('whoosh')
        raf = requestAnimationFrame(tick)
      }, 0)
    })

    const skip = () => {
      if (ended) return
      ended = true
      cancelAnimationFrame(raf)
      leave(600)
    }
    el.addEventListener('pointerdown', skip)
    addEventListener('keydown', skip)
    return () => {
      clearTimeout(kick)
      cancelAnimationFrame(raf)
      removeEventListener('resize', fit)
      el.removeEventListener('pointerdown', skip)
      removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone, onReveal])

  return (
    <div ref={root} className="fixed inset-0 z-[400] overflow-hidden bg-[#efeeea]" style={{ clipPath: 'inset(0% 0 0 0)' }} role="status" aria-label="Loading">
      {/* what the wall uncovers */}
      <div className="absolute inset-0 flex items-center justify-center px-5">
        <p className="text-center font-[family-name:var(--font-display)] text-[clamp(72px,22vh,240px)] leading-none tracking-[-0.02em] text-accent">{INTRO_WORD}</p>
      </div>
      <div className="grain-overlay pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* the wall */}
      <div ref={wall} className="absolute inset-y-0 left-0 w-[140vw] bg-black" style={{ transform: 'translateX(0px)' }} aria-hidden="true" />

      {/* the boy, drawn as a cut-out puppet */}
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />

      <button type="button" className="micro absolute bottom-5 right-5 z-10 text-[#8a8a86] hover:text-accent">
        {t.skipIntro} →
      </button>
    </div>
  )
}
