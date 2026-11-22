import { useEffect, useRef } from 'react'
import { about } from '../data/content'
import { site } from '../data/site'
import { FadeIn, Reveal } from '../components/ui'
import { isTouch, prefersReducedMotion } from '../lib/env'

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-void py-28 sm:py-40" aria-label="About">
      <div className="mx-auto grid max-w-[1440px] gap-16 px-5 sm:px-10 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
        <div>
          <div className="mb-8 flex items-center gap-4">
            <span className="section-index">02</span>
            <span className="h-px w-12 bg-line" />
            <span className="label">The human behind the code</span>
          </div>
          <Reveal as="h2" className="display text-[clamp(52px,9vw,140px)] text-snow">
            More than <span className="text-ice">just code.</span>
          </Reveal>
          <Reveal as="p" className="mt-10 max-w-xl font-display text-[clamp(20px,2vw,26px)] leading-[1.35] tracking-[-0.01em] text-snow/90" delay={0.1}>
            {about.intro}
          </Reveal>
        </div>
        <FadeIn className="relative">
          <Portrait />
        </FadeIn>
      </div>

      <div className="mx-auto mt-24 grid max-w-[1440px] gap-px overflow-hidden px-5 sm:mt-32 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
        {about.pillars.map((p, i) => (
          <FadeIn key={p.label} delay={i * 0.08} className="group relative border-t border-line py-8 pr-6 sm:border-l sm:pl-6 lg:min-h-[260px]">
            <span className="absolute left-0 top-0 h-px w-0 bg-neon transition-[width] duration-700 ease-[var(--ease-cine)] group-hover:w-full" />
            <p className="section-index">{String(i + 1).padStart(2, '0')} · {p.label}</p>
            <h3 className="mt-6 font-display text-2xl leading-tight tracking-[-0.02em] text-snow">{p.title}</h3>
            <p className="mt-4 text-[15px] leading-relaxed text-mute">{p.text}</p>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}

/** Abstract interactive "portrait": a 3D gyroscope of rings around a monogram, with floating code fragments. */
function Portrait() {
  const box = useRef<HTMLDivElement>(null)
  const gyro = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el || isTouch() || prefersReducedMotion()) return
    let raf = 0
    const target = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      target.y = ((e.clientX - r.left) / r.width - 0.5) * 30
      target.x = -((e.clientY - r.top) / r.height - 0.5) * 30
    }
    const loop = () => {
      cur.x += (target.x - cur.x) * 0.08
      cur.y += (target.y - cur.y) * 0.08
      if (gyro.current) gyro.current.style.transform = `rotateX(${cur.x}deg) rotateY(${cur.y}deg)`
      raf = requestAnimationFrame(loop)
    }
    loop()
    addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onMove)
    }
  }, [])

  const fragments = [
    { t: 'const idea = await explore()', c: 'left-0 top-[8%]' },
    { t: 'design(experience)', c: 'right-0 top-[22%]' },
    { t: 'ship() // with care', c: 'left-[4%] bottom-[18%]' },
    { t: `${site.brand.toLowerCase()}`, c: 'right-[6%] bottom-[6%]' },
  ]

  return (
    <div ref={box} className="relative mx-auto aspect-square w-full max-w-[560px] [perspective:1000px]" aria-hidden="true">
      <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgb(37_99_255/0.28),transparent_68%)] blur-xl" />
      <div ref={gyro} className="absolute inset-0 [transform-style:preserve-3d]">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute inset-[10%] rounded-full border border-ice/20 [transform-style:preserve-3d]"
            style={{ transform: `rotateX(${60 + i * 12}deg) rotateY(${i * 45}deg)`, animation: `spin-slow ${28 + i * 9}s linear infinite ${i % 2 ? 'reverse' : ''}` }}
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 rounded-full bg-neon shadow-[0_0_12px_#00a3ff]" />
          </div>
        ))}
        <div className="absolute inset-[30%] flex items-center justify-center rounded-full border border-line bg-[radial-gradient(circle_at_35%_30%,#1a2b55,#070b16_70%)] shadow-[inset_0_0_60px_rgb(0_163_255/0.25),0_0_80px_rgb(37_99_255/0.25)]">
          <span className="display text-[clamp(48px,8vw,96px)] text-snow">JJ</span>
        </div>
      </div>
      {fragments.map((f, i) => (
        <span
          key={f.t}
          className={`glass absolute rounded-md px-3 py-1.5 font-mono text-[10px] text-ice sm:text-[11px] ${f.c}`}
          style={{ animation: `float-y ${5 + i}s ease-in-out ${i * 0.7}s infinite` }}
        >
          {f.t}
        </span>
      ))}
      <span className="label absolute bottom-0 left-1/2 -translate-x-1/2">Portrait · abstract</span>
    </div>
  )
}
