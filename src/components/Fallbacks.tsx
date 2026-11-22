import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'

/** Lightweight 2D starfield used while 3D loads, or when WebGL is unavailable. */
export function StarfieldFallback({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const dpr = Math.min(devicePixelRatio, 2)
    const fit = () => {
      c.width = c.clientWidth * dpr
      c.height = c.clientHeight * dpr
    }
    fit()
    const stars = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() }))
    const reduced = prefersReducedMotion()
    let raf = 0
    let t = 0
    const draw = () => {
      t += 0.002
      ctx.clearRect(0, 0, c.width, c.height)
      const g = ctx.createRadialGradient(c.width * 0.68, c.height * 0.5, 0, c.width * 0.68, c.height * 0.5, c.height * 0.45)
      g.addColorStop(0, 'rgba(0,163,255,0.35)')
      g.addColorStop(0.4, 'rgba(37,99,255,0.12)')
      g.addColorStop(1, 'rgba(3,4,7,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, c.width, c.height)
      for (const s of stars) {
        const x = ((s.x + t * s.z * 0.2) % 1) * c.width
        const y = s.y * c.height
        ctx.fillStyle = `rgba(139,216,255,${0.2 + s.z * 0.7})`
        ctx.fillRect(x, y, (0.6 + s.z * 1.4) * dpr, (0.6 + s.z * 1.4) * dpr)
      }
      if (!reduced) raf = requestAnimationFrame(draw)
    }
    draw()
    addEventListener('resize', fit)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', fit)
    }
  }, [])
  return <canvas ref={ref} className={`absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />
}
