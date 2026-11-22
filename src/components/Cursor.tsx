import { useEffect, useRef } from 'react'
import { isTouch, prefersReducedMotion } from '../lib/env'

/**
 * Custom cursor (desktop only): a dot plus a trailing ring.
 * Elements with [data-cursor] grow the ring; [data-magnetic] elements pull toward the pointer.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (isTouch()) return
    const reduced = prefersReducedMotion()
    document.documentElement.classList.add('has-cursor')
    const pos = { x: innerWidth / 2, y: innerHeight / 2 }
    const ringPos = { ...pos }
    let scale = 1
    let targetScale = 1
    let raf = 0
    let visible = false

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pos.x = e.clientX
      pos.y = e.clientY
      if (!visible) {
        visible = true
        ringPos.x = pos.x
        ringPos.y = pos.y
        dot.current?.classList.remove('opacity-0')
        ring.current?.classList.remove('opacity-0')
      }
      const t = (e.target as Element | null)?.closest?.('[data-cursor], a, button, [role="button"]') as HTMLElement | null
      const text = t?.dataset.cursor ?? ''
      targetScale = t ? (text ? 3.2 : 1.8) : 1
      if (label.current) label.current.textContent = text
    }
    const onLeave = () => {
      visible = false
      dot.current?.classList.add('opacity-0')
      ring.current?.classList.add('opacity-0')
    }

    // Magnetic elements
    const magnets = new Map<HTMLElement, { x: number; y: number }>()
    const onMagnet = (e: PointerEvent) => {
      document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        const r = el.getBoundingClientRect()
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const dx = e.clientX - cx
        const dy = e.clientY - cy
        const dist = Math.hypot(dx, dy)
        const range = Math.max(r.width, r.height) * 0.9
        const m = magnets.get(el) ?? { x: 0, y: 0 }
        if (dist < range) {
          m.x = dx * 0.28
          m.y = dy * 0.28
        } else {
          m.x = 0
          m.y = 0
        }
        magnets.set(el, m)
        el.style.transform = `translate(${m.x}px, ${m.y}px)`
      })
    }

    const loop = () => {
      const k = reduced ? 1 : 0.18
      ringPos.x += (pos.x - ringPos.x) * k
      ringPos.y += (pos.y - ringPos.y) * k
      scale += (targetScale - scale) * 0.15
      if (!visible) {
        raf = requestAnimationFrame(loop)
        return
      }
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      if (ring.current) ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) scale(${scale})`
      raf = requestAnimationFrame(loop)
    }
    loop()

    addEventListener('pointermove', onMove, { passive: true })
    if (!reduced) addEventListener('pointermove', onMagnet, { passive: true })
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) onLeave()
    }
    document.addEventListener('mouseout', onOut)
    addEventListener('blur', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointermove', onMagnet)
      document.removeEventListener('mouseout', onOut)
      removeEventListener('blur', onLeave)
      document.documentElement.classList.remove('has-cursor')
      magnets.forEach((_, el) => (el.style.transform = ''))
    }
  }, [])

  if (typeof window !== 'undefined' && isTouch()) return null

  return (
    <>
      <div
        ref={ring}
        data-cursor-el
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full border border-ice/50 opacity-0 mix-blend-difference transition-opacity duration-300"
      >
        <span ref={label} className="font-mono text-[4px] uppercase tracking-[0.2em] text-snow" />
      </div>
      <div
        ref={dot}
        data-cursor-el
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[91] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-ice opacity-0 transition-opacity duration-300"
      />
    </>
  )
}
