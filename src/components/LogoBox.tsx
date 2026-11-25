import { useEffect, useRef } from 'react'
import { site } from '../data/site'
import { useI18n } from '../lib/i18n'
import { prefersReducedMotion } from '../lib/env'
import { HeadPortrait } from './HeadPortrait'

/**
 * The logo in the top-left corner is a small 3D box (a rectangular prism) with four sides:
 * the vertical wordmark and the portrait stamp, twice each.
 * Scrolling or wheeling spins it around its vertical axis with momentum, and it slowly settles
 * back toward a face, the way the reference logo turns as you move through the site.
 */
const W = 62 // width of every side, so the prism has a square cross-section
const H = 168

function Wordmark() {
  const { t } = useI18n()
  return (
    <div className="flex h-full items-start justify-center gap-1 bg-void pt-0.5">
      <span className="block whitespace-nowrap text-[28px] font-bold uppercase leading-none tracking-[-0.03em] text-snow [writing-mode:vertical-rl] rotate-180">
        {site.shortName}
        <sup className="text-[11px] text-accent">©</sup>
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
}

function Stamp() {
  return (
    <div className="flex h-full flex-col border border-snow/80 bg-void">
      <span className="mx-1 mt-1 block border border-snow/70 px-0.5 text-center text-[8.5px] font-bold uppercase leading-[1.5] tracking-[0.02em] text-snow">
        {site.shortName}
      </span>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <HeadPortrait className="absolute -left-[38px] top-[4px] aspect-[520/560] w-[136px]" still />
      </div>
    </div>
  )
}

export function LogoBox({ className = '' }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    if (prefersReducedMotion()) return
    let angle = 0
    let vel = 0
    let raf = 0
    let lastY = scrollY
    let lastTouch = 0
    const push = (d: number) => {
      vel += Math.max(-14, Math.min(14, d * 0.09))
    }
    const onWheel = (e: WheelEvent) => push(e.deltaY)
    const onScroll = () => {
      // scrolling without a wheel (keys, scrollbar, touch) still turns it
      const dy = scrollY - lastY
      lastY = scrollY
      if (Math.abs(dy) > 0 && performance.now() - lastWheel > 120) push(dy * 0.6)
    }
    let lastWheel = 0
    const markWheel = () => (lastWheel = performance.now())
    const onTouch = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0
      if (lastTouch) push((lastTouch - y) * 2)
      lastTouch = y
    }
    const endTouch = () => (lastTouch = 0)
    const loop = () => {
      raf = requestAnimationFrame(loop)
      angle += vel
      vel *= 0.92
      // a soft pull toward the nearest side once it slows down
      if (Math.abs(vel) < 0.6) {
        const near = Math.round(angle / 90) * 90
        angle += (near - angle) * 0.045
      }
      el.style.transform = `rotateY(${angle.toFixed(2)}deg)`
    }
    addEventListener('wheel', onWheel, { passive: true })
    addEventListener('wheel', markWheel, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('touchmove', onTouch, { passive: true })
    addEventListener('touchend', endTouch, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('wheel', onWheel)
      removeEventListener('wheel', markWheel)
      removeEventListener('scroll', onScroll)
      removeEventListener('touchmove', onTouch)
      removeEventListener('touchend', endTouch)
    }
  }, [])

  const face = (i: number) => ({ width: W, height: H, transform: `rotateY(${i * 90}deg) translateZ(${W / 2}px)` })
  return (
    <div className={className} style={{ width: W, height: H, perspective: 520 }}>
      <div ref={box} className="relative h-full w-full [transform-style:preserve-3d]" style={{ transform: 'rotateY(0deg)' }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="absolute left-0 top-0 overflow-hidden [backface-visibility:hidden]" style={face(i)}>
            {i % 2 === 0 ? <Wordmark /> : <Stamp />}
            {/* sides turned away from you catch less light */}
          </div>
        ))}
      </div>
    </div>
  )
}
