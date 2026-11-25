import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { sfx } from '../lib/sound'
import { POSES, boySrc, preloadBoy, type Pose } from './Boy'

/**
 * Opening scene: the screen is a solid black wall. A character walks in from the left,
 * leans into the wall and pushes it off to the right, uncovering the name.
 * Then the whole scene lifts away to show the site. Click, tap or press a key to skip.
 */
export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { t } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const wall = useRef<HTMLDivElement>(null)
  const boy = useRef<HTMLImageElement>(null)
  const done = useRef(false)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const finish = () => {
      if (done.current) return
      done.current = true
      onDone()
    }
    // the site comes down from the top like a curtain over the name
    const leave = (ms = 700) => {
      onReveal()
      el.style.transition = `clip-path ${ms}ms cubic-bezier(0.7,0,0.2,1)`
      el.style.clipPath = 'inset(100% 0 0 0)'
      setTimeout(finish, ms)
    }
    if (prefersReducedMotion()) {
      if (wall.current) wall.current.style.transform = 'translateX(100%)'
      const id = setTimeout(() => leave(400), 900)
      return () => clearTimeout(id)
    }

    let raf = 0
    let start = 0
    let lastX = 0
    let ended = false
    const W = () => innerWidth
    preloadBoy()
    // Where the wall's edge is (share of the screen width) over time, read frame by frame from the reference:
    // a quick first shove, a pause, a second shove, a long strain against the name, then one big push off the screen.
    const KEYS: [number, number][] = [
      [0, 0],
      [0.2, 0.04],
      [0.4, 0.22],
      [0.6, 0.29],
      [1.0, 0.33],
      [1.2, 0.48],
      [1.4, 0.58],
      [2.2, 0.61],
      [2.4, 0.65],
      [2.6, 0.7],
      [2.8, 0.82],
      [3.0, 1.06],
    ]
    const edge = (t: number) => {
      if (t <= 0) return 0
      for (let i = 1; i < KEYS.length; i++) {
        const [t1, v1] = KEYS[i]
        const [t0, v0] = KEYS[i - 1]
        if (t <= t1) {
          const k = (t - t0) / (t1 - t0)
          return v0 + (v1 - v0) * (k * k * (3 - 2 * k))
        }
      }
      return KEYS[KEYS.length - 1][1]
    }
    // sprite sizes come from the same drawing sheet, so one unit keeps every pose at the same scale
    const unit = () => (innerHeight * 0.46) / POSES.stand[1]
    let lastFrame = ''
    const show = (pose: Pose) => {
      if (pose === lastFrame || !boy.current) return
      lastFrame = pose
      boy.current.src = boySrc(pose)
      boy.current.width = POSES[pose][0] * unit()
      boy.current.height = POSES[pose][1] * unit()
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!start) start = now
      const t = (now - start) / 1000
      const u = unit()
      const wallX = edge(t) * W()
      const dx = wallX - lastX
      lastX = wallX
      if (wall.current) wall.current.style.transform = `translateX(${Math.min(W() * 1.2, wallX)}px)`
      const ground = innerHeight * 0.74
      const el = boy.current
      if (!el) return
      if (t <= 3) {
        // pushing: palms on the wall's edge. Straining = a fast tremble; shoving = leaning a bit further in
        show('push')
        const straining = dx < 1.5
        const shake = straining ? Math.sin(t * 70) * 1.4 : 0
        const lunge = straining ? 0 : Math.min(4, dx * 0.25)
        el.style.transform = `translate(${(wallX - POSES.push[0] * u + shake).toFixed(1)}px, ${(ground - POSES.push[1] * u).toFixed(1)}px) rotate(${(lunge * 0.6).toFixed(2)}deg)`
      } else {
        // the wall is gone: he stumbles on and walks off to the right
        const k = t - 3
        const pose: Pose = Math.floor(k / 0.16) % 2 ? 'walk2' : 'walk1'
        show(pose)
        const x = W() * 1.06 - POSES.push[0] * u * 0.4 + k * W() * 0.55
        const bob = Math.abs(Math.sin((k / 0.16) * Math.PI)) * -6
        el.style.transform = `translate(${(x - POSES[pose][0] * u * 0.5).toFixed(1)}px, ${(ground - POSES[pose][1] * u + bob).toFixed(1)}px)`
      }
      if (t >= 3.4 && !ended) {
        ended = true
        cancelAnimationFrame(raf)
        // the name holds on its own for a moment, then the site drops over it
        setTimeout(() => leave(700), 1400)
      }
    }
    const kick = setTimeout(() => {
      sfx('whoosh')
      raf = requestAnimationFrame(tick)
    }, 200)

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
      el.removeEventListener('pointerdown', skip)
      removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone, onReveal])

  return (
    <div ref={root} className="fixed inset-0 z-[400] overflow-hidden bg-[#efeeea]" style={{ clipPath: 'inset(0% 0 0 0)' }} role="status" aria-label="Loading">
      {/* what the wall uncovers */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
        <div className="serif-caps text-center text-[clamp(44px,11vh,120px)] leading-[0.86] tracking-[-0.01em] text-accent">
          Jahongir
          <span className="block">Jaloliddinov</span>
        </div>
      </div>
      <div className="grain-overlay pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* the wall */}
      <div ref={wall} className="absolute inset-y-0 left-0 w-[140vw] bg-black" style={{ transform: 'translateX(0px)' }} aria-hidden="true">

      </div>

      {/* the boy (sprites cut from the character sheet) */}
      <img ref={boy} src={boySrc('push')} alt="" draggable={false} className="pointer-events-none absolute left-0 top-0 origin-bottom-right select-none will-change-transform" style={{ transform: 'translate(-600px, 0)' }} aria-hidden="true" />

      <button type="button" className="micro absolute bottom-5 right-5 z-10 text-[#8a8a86] hover:text-accent">
        {t.skipIntro} →
      </button>
    </div>
  )
}
