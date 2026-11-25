import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { HeadPortrait } from './HeadPortrait'

/**
 * The logo is a tall box, like a carton standing on the corner of the page.
 * Its front is a portrait card, its side carries the vertical wordmark and the small print.
 * At the very top of the work page you only see the side (the wordmark). Anywhere else it turns
 * to a three-quarter view so the face shows too. Scrolling spins it with the scroll speed and a
 * spring brings it back; a page change gives it a full turn.
 */
const W = 58 // front (portrait) width
const D = 66 // side (wordmark) width
const H = 140

const SIDE = -90 // wordmark faces the viewer
const QUARTER = -42 // face on the left, wordmark on the right

export function LogoBox({ showFace, spinKey }: { showFace: boolean; spinKey: string }) {
  const { t } = useI18n()
  const box = useRef<HTMLDivElement>(null)
  const st = useRef({ a: SIDE, v: 0, rest: SIDE, raf: 0, lastY: 0 })

  // physics loop, only runs while the box is moving
  const wake = useRef<() => void>(() => {})
  useEffect(() => {
    const s = st.current
    const apply = () => {
      if (box.current) box.current.style.transform = `translateZ(${-D / 2}px) rotateY(${s.a}deg)`
    }
    const step = () => {
      // faces repeat every 180deg, so settle on the nearest copy of the rest angle
      const target = s.rest + Math.round((s.a - s.rest) / 180) * 180
      s.v += (target - s.a) * 0.06
      s.v *= 0.82
      s.a += s.v
      apply()
      if (Math.abs(s.v) < 0.02 && Math.abs(target - s.a) < 0.05) {
        s.a = target
        apply()
        s.raf = 0
        return
      }
      s.raf = requestAnimationFrame(step)
    }
    wake.current = () => {
      if (prefersReducedMotion()) {
        s.a = s.rest
        apply()
        return
      }
      if (!s.raf) s.raf = requestAnimationFrame(step)
    }
    apply()
    s.lastY = scrollY
    const onScroll = () => {
      const dy = scrollY - s.lastY
      s.lastY = scrollY
      // the faster you scroll, the harder it spins (capped so it never blurs into a wheel)
      s.v += Math.max(-9, Math.min(9, dy * 0.06))
      wake.current()
    }
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('scroll', onScroll)
      cancelAnimationFrame(s.raf)
      s.raf = 0
    }
  }, [])

  useEffect(() => {
    st.current.rest = showFace ? QUARTER : SIDE
    wake.current()
  }, [showFace])

  // a page change: one full turn, easing into the rest pose
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    st.current.v -= 26
    wake.current()
  }, [spinKey])

  const face = 'absolute left-0 top-0 overflow-hidden border border-snow/80 bg-void [backface-visibility:hidden]'
  const portrait = (
    <div className={face} style={{ width: W, height: H }}>
      <p className="border-b border-snow/80 py-[3px] text-center text-[8px] font-bold uppercase leading-none tracking-[0.02em] text-snow">Jahongir</p>
      <div className="absolute inset-x-0 bottom-0 top-[15px] overflow-hidden">
        <HeadPortrait className="absolute top-[-26px] left-1/2 aspect-[520/560] w-[126px] -translate-x-1/2" still />
      </div>
    </div>
  )
  const wordmark = (
    <div className={`${face} flex items-start gap-1.5 border-transparent pl-1`} style={{ width: D, height: H }}>
      <span className="block whitespace-nowrap text-[26px] font-bold uppercase leading-none tracking-[-0.03em] text-snow [writing-mode:vertical-rl] rotate-180">
        Jahongir<sup className="text-[10px] text-accent">©</sup>
      </span>
      <span className="block whitespace-nowrap text-[8px] font-medium uppercase leading-[1.25] tracking-[0.02em] text-snow/60 [writing-mode:vertical-rl] rotate-180">
        copyright {new Date().getFullYear()}
        <br />
        {t.city}, uz
        <br />
        +998
      </span>
    </div>
  )

  return (
    <div className="relative" style={{ width: Math.max(W, D) + 20, height: H, perspective: 700, perspectiveOrigin: '30% 50%' }} aria-hidden="true">
      <div ref={box} className="absolute left-0 top-0 [transform-style:preserve-3d]" style={{ width: W, height: H, transformOrigin: `${W / 2}px 50% 0` }}>
        {/* front and back: the portrait card */}
        <div className="absolute left-0 top-0 [transform-style:preserve-3d]" style={{ transform: `translateZ(${D / 2}px)` }}>
          {portrait}
        </div>
        <div className="absolute left-0 top-0 [transform-style:preserve-3d]" style={{ transform: `rotateY(180deg) translateZ(${D / 2}px)` }}>
          {portrait}
        </div>
        {/* right and left: the wordmark */}
        <div className="absolute top-0 [transform-style:preserve-3d]" style={{ left: (W - D) / 2, transform: `rotateY(90deg) translateZ(${W / 2}px)` }}>
          {wordmark}
        </div>
        <div className="absolute top-0 [transform-style:preserve-3d]" style={{ left: (W - D) / 2, transform: `rotateY(-90deg) translateZ(${W / 2}px)` }}>
          {wordmark}
        </div>
      </div>
    </div>
  )
}
