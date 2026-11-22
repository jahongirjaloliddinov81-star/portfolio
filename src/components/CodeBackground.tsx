import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'

/**
 * Site-wide "coding / hacking" backdrop: falling code built from real snippets of this site,
 * drawn on one fixed canvas behind every section. Throttled, lighter on phones, paused when the tab is hidden.
 */
const SNIPPETS = [
  'const site = { name: "Jahongir Jaloliddinov", role: "Creative Developer" }',
  'export default function App() { return <Universe /> }',
  'await supabase.from("orders").select("*").eq("status", "new")',
  'create policy "own rows" on profiles using (auth.uid() = id);',
  'gsap.to(core, { scale: 1.2, ease: "expo.out" })',
  'new THREE.SphereGeometry(1, 12, 6, phi, len, theta, h)',
  'bot.on("message", (ctx) => ctx.reply(menu))',
  'ssh guest@jahongir.dev && npm run build',
  'git push origin main  # deploys to vercel',
  'SELECT count(*) FROM features WHERE shipped = true;',
  '0x2563ff 0x00a3ff 0x8bd8ff 0x030407',
  'if (!user) return redirect("/login")',
]

export function CodeBackground() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const reduced = prefersReducedMotion()
    const narrow = innerWidth < 768
    const dpr = Math.min(devicePixelRatio, narrow ? 1.5 : 2)
    const size = narrow ? 13 : 15
    const stream = SNIPPETS.join('   ').split('')
    let cols = 0
    let drops: { y: number; i: number; speed: number }[] = []

    const fit = () => {
      c.width = innerWidth * dpr
      c.height = innerHeight * dpr
      cols = Math.ceil(innerWidth / (size * (narrow ? 1.6 : 1.25)))
      drops = Array.from({ length: cols }, () => ({ y: Math.random() * -80, i: (Math.random() * stream.length) | 0, speed: 0.4 + Math.random() * 0.8 }))
      ctx.fillStyle = '#030407'
      ctx.fillRect(0, 0, c.width, c.height)
    }
    fit()

    let raf = 0
    let last = 0
    const frame = narrow ? 70 : 50
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (document.hidden || t - last < frame) return
      last = t
      ctx.fillStyle = 'rgba(3,4,7,0.12)'
      ctx.fillRect(0, 0, c.width, c.height)
      ctx.font = `${size * dpr}px "JetBrains Mono", ui-monospace, monospace`
      const colW = c.width / cols
      for (let k = 0; k < cols; k++) {
        const d = drops[k]
        const ch = stream[d.i % stream.length]
        d.i++
        const y = d.y * size * dpr
        const head = Math.random() > 0.985
        ctx.fillStyle = head ? 'rgba(244,247,255,0.9)' : k % 9 === 0 ? 'rgba(139,216,255,0.7)' : 'rgba(0,163,255,0.55)'
        ctx.fillText(ch, k * colW, y)
        d.y += d.speed
        if (y > c.height && Math.random() > 0.97) {
          d.y = Math.random() * -30
          d.i = (Math.random() * stream.length) | 0
        }
      }
    }
    if (reduced) {
      // one still frame of code
      for (let n = 0; n < 40; n++) draw(n * 1000)
      cancelAnimationFrame(raf)
    } else raf = requestAnimationFrame(draw)
    addEventListener('resize', fit)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', fit)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <canvas ref={ref} className="h-full w-full opacity-[0.55]" />
      {/* keep text readable: darker in the middle of the screen, scanlines on top */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_50%,rgb(3_4_7/0.55),rgb(3_4_7/0.1)_80%)]" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0_2px,rgb(0_0_0/0.18)_2px_3px)] opacity-60" />
    </div>
  )
}
