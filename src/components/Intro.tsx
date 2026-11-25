import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { sfx } from '../lib/sound'
import { RIGS, drawPose, loadRigs, type Pose } from '../lib/puppet'

/** The word the wall uncovers. */
export const INTRO_WORD = 'zrVrix'

/**
 * Opening scene, timed frame by frame from the reference recording. A black wall covers the screen.
 * It cracks open at the left edge with Jahongir's character already pushing it (cut-out puppet:
 * legs swing at the hips and bend at the knees), gives in two shoves with a stubborn hold between,
 * then lurches off the right side and he goes with it. The word holds, and the site drops over it.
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
    const u = () => Math.min((H * 0.46) / 483, (W * 0.55) / 387) // narrow phones: keep him to about half the width
    const ground = () => H * 0.7 // where the ankles meet the floor
    const push = RIGS.push

    // ---- timeline, measured frame by frame from the reference recording (seconds since the wall
    // starts to give → where its left edge is, as a share of the screen width). He is pushing from
    // the very first frame: the wall cracks open at the left edge with his hands already on it,
    // gives in two shoves with a stubborn hold between, then lurches off the right side and he
    // goes with it, still pushing.
    const KEYS: [number, number][] = [
      [0, 0],
      [0.05, 0.03],
      [0.15, 0.09],
      [0.25, 0.24],
      [0.35, 0.284],
      [0.45, 0.299],
      [0.75, 0.3],
      [0.85, 0.325],
      [0.95, 0.36],
      [1.05, 0.45],
      [1.15, 0.547],
      [1.25, 0.594],
      [1.35, 0.599],
      [2.0, 0.603],
      [2.15, 0.613],
      [2.25, 0.629],
      [2.35, 0.64],
      [2.45, 0.683],
      [2.55, 0.734],
      [2.65, 0.774],
      [2.75, 0.847],
      [2.85, 0.985],
    ]
    const OFF = () => W + push.w * u() + 40 // wall edge once he is fully off-screen too
    const PUSH_T = 3.0
    const HOLD = 1.6 // the word on its own before the site drops over it
    const edgeAt = (t: number) => {
      if (t <= 0) return 0
      for (let i = 1; i < KEYS.length; i++) {
        const [t1, v1] = KEYS[i]
        const [t0, v0] = KEYS[i - 1]
        if (t <= t1) return (v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)) * W
      }
      const [tl, vl] = KEYS[KEYS.length - 1]
      const k = Math.min(1, (t - tl) / (PUSH_T - tl))
      return vl * W + k * (OFF() - vl * W)
    }

    // while the wall gives he drives it with steps (the back foot swings up under him and reaches
    // back again); while it holds he braces on planted feet and strains, with sweat and sparkles
    let stepAcc = 0
    let lastEdge = 0
    let strainLvl = 0
    const pushPose = (dx: number, dt: number, t: number): { pose: Pose; shake: number; strain: number } => {
      const speed = dx / dt / W // screen widths per second
      const moving = speed > 0.04
      if (moving) stepAcc += dx / u() / 240
      else if (stepAcc % 1 > 0.001) stepAcc = Math.min(Math.floor(stepAcc) + 1, stepAcc + dt * 4) // land the step, then plant
      const n = Math.floor(stepAcc)
      const k = Math.sin(Math.PI * (stepAcc - n))
      const backStep = n % 2 === 0 // alternate: back foot comes through, then the front foot re-plants
      strainLvl += ((moving ? 0 : 1) - strainLvl) * Math.min(1, dt * 6)
      return {
        pose: {
          rig: 'push',
          back: backStep ? -24 * k : 0,
          backKnee: backStep ? 34 * k : 0,
          front: backStep ? 0 : -10 * k,
          frontKnee: backStep ? 0 : 26 * k,
          body: strainLvl * Math.sin(t * 23) * 0.5 - (moving ? 1.4 : 0) + 0.8 * k,
        },
        shake: strainLvl * Math.sin(t * 71) * 1.2,
        strain: strainLvl,
      }
    }

    // sweat drops and effort sparkles by his face while he strains (sprite coordinates)
    const effort = (x0: number, y0: number, U: number, t: number, a: number) => {
      if (a < 0.05) return
      ctx.save()
      ctx.translate(x0, y0)
      ctx.scale(U, U)
      ctx.globalAlpha = a
      ctx.lineWidth = 2.2
      ctx.strokeStyle = '#111'
      ctx.fillStyle = '#ffffff'
      // two drops that pop out and slide off, on a loop
      for (const [dx0, dy0, ph] of [[338, 26, 0], [326, 4, 0.5]] as const) {
        const c = (t * 1.6 + ph) % 1
        const x = dx0 + c * 10
        const y = dy0 - 6 + c * 14
        const r = 5 * Math.min(1, c * 4)
        ctx.beginPath()
        ctx.moveTo(x, y - r * 1.9)
        ctx.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r)
        ctx.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.9)
        ctx.fill()
        ctx.stroke()
      }
      // a little four-point sparkle that blinks above his head
      const sp = 0.5 + 0.5 * Math.sin(t * 13)
      const sx = 248
      const sy = -6
      const L = 4 + 6 * sp
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.moveTo(sx - L, sy)
      ctx.lineTo(sx + L, sy)
      ctx.moveTo(sx, sy - L)
      ctx.lineTo(sx, sy + L)
      ctx.stroke()
      ctx.restore()
    }

    let start = 0
    let last = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!start) {
        start = now
        last = now
      }
      const t = (now - start) / 1000
      const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000))
      last = now
      const U = u()
      const G = ground()
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)

      const wallX = edgeAt(t)
      const dx = wallX - (lastEdge || wallX)
      lastEdge = wallX
      if (t < PUSH_T) {
        const { pose, shake, strain } = pushPose(Math.max(0, dx), dt, t)
        const bx = wallX - push.w * U + shake
        const by = G - push.back.ankle[1] * U
        drawPose(ctx, pose, bx, by, U)
        effort(bx, by, U, t, strain)
      }
      if (wall.current) wall.current.style.transform = `translateX(${wallX.toFixed(1)}px)`

      if (t >= PUSH_T && !ended) {
        ended = true
        cancelAnimationFrame(raf)
        ctx.clearRect(0, 0, W, H)
        // the word holds on its own, then the site drops over it from the top
        setTimeout(() => leave(800), HOLD * 1000)
      }
    }
    let kick = 0
    loadRigs().then(() => {
      if (ended) return
      kick = window.setTimeout(() => {
        sfx('whoosh')
        raf = requestAnimationFrame(tick)
      }, 250)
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
        <p className="text-center font-[family-name:var(--font-display)] text-[min(30vh,25vw)] leading-none tracking-[-0.02em] text-accent">{INTRO_WORD}</p>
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
