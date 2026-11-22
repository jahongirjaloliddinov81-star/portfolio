import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { site } from '../data/site'
import { gsap, scrollToId } from '../lib/scroll'
import { getTier, hasWebGL, prefersReducedMotion } from '../lib/env'
import { useInView } from '../hooks/useInView'
import { MagneticButton } from '../components/ui'
import { Assistant } from '../components/Assistant'
import { Sparkles } from 'lucide-react'
import { StarfieldFallback } from '../components/Fallbacks'

const HeroScene = lazy(() => import('../three/HeroScene'))

export function Hero({ ready }: { ready: boolean }) {
  const [sectionRef, inView] = useInView<HTMLElement>('0px')
  const [webgl] = useState(() => hasWebGL())
  const [tier] = useState(() => getTier())
  const [reduced] = useState(() => prefersReducedMotion())
  const [aiOpen, setAiOpen] = useState(false)
  const content = useRef<HTMLDivElement>(null)

  // Intro timeline once the loader is gone
  useEffect(() => {
    if (!ready || !content.current) return
    if (reduced) return
    const el = content.current
    const tl = gsap.timeline({ delay: 0.1 })
    tl.from(el.querySelectorAll('[data-h="line"] > span'), { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.09 })
      .from(el.querySelectorAll('[data-h="fade"]'), { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 }, '-=1.0')
    return () => {
      tl.kill()
    }
  }, [ready, reduced])

  // Hero copy drifts and fades as you scroll away (parallax)
  useEffect(() => {
    if (reduced || !content.current) return
    const tween = gsap.to(content.current, {
      yPercent: -18,
      opacity: 0,
      ease: 'none',
      scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
    }
  }, [reduced, sectionRef])

  return (
    <section ref={sectionRef} id="home" className="grain relative h-[100svh] min-h-[640px] overflow-hidden bg-void" aria-label="Introduction">
      {/* Scene */}
      <div className="absolute inset-0">
        {webgl ? (
          <Suspense fallback={<StarfieldFallback />}>
            <HeroScene tier={tier} active={inView} reduced={reduced} onCoreClick={() => setAiOpen(true)} />
          </Suspense>
        ) : (
          <StarfieldFallback />
        )}
      </div>
      {/* Readability gradients */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_15%_60%,rgb(3_4_7/0.92),rgb(3_4_7/0.5)_45%,transparent_75%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-void to-transparent" />

      {/* Copy */}
      <div ref={content} className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-5 pb-24 sm:px-10 sm:pb-28 md:justify-center md:pb-0">
        <div className="max-w-none">
          <p data-h="fade" className="label mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-neon" />
            {site.role}
            <span className="text-electric">/</span>
            <span className="text-ice">Uzbekistan</span>
          </p>
          <h1 className="font-display font-medium tracking-[-0.04em] leading-[0.86] text-snow">
            <span data-h="line" className="reveal-line -ml-[0.12em] pb-[0.08em] pl-[0.12em] pr-[0.12em]">
              <span className="text-[clamp(60px,11.5vw,176px)]">JAHONGIR</span>
            </span>
            <span data-h="line" className="reveal-line -ml-[0.12em] pl-[0.12em] pr-[0.12em]">
              <span className="bg-gradient-to-r from-ice via-neon to-electric bg-clip-text text-[clamp(26px,4.4vw,66px)] tracking-[-0.02em] text-transparent">JALOLIDDINOV</span>
            </span>
            <span className="sr-only"> · Creative developer</span>
          </h1>
          <p data-h="fade" className="mt-8 max-w-xl font-display text-[clamp(20px,2.2vw,28px)] leading-[1.2] tracking-[-0.01em] text-snow">
            Building the digital future, one idea at a time.
          </p>
          <p data-h="fade" className="mt-4 max-w-md text-[15px] leading-relaxed text-mute">
            I create websites, applications, and digital products that combine thoughtful design with powerful technology.
          </p>
          <div data-h="fade" className="pointer-events-auto mt-10 flex flex-wrap gap-3">
            <MagneticButton onClick={() => scrollToId('work')} cursor="explore">
              Explore my work <ArrowRight size={14} />
            </MagneticButton>
            <MagneticButton variant="ghost" onClick={() => scrollToId('contact')}>
              Let&apos;s connect
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1440px] items-end justify-between px-5 pb-6 sm:px-10">
        <button
          type="button"
          onClick={() => scrollToId('about')}
          className="pointer-events-auto flex items-center gap-3 font-mono text-[10px] tracking-[0.25em] text-mute uppercase hover:text-snow"
          aria-label="Scroll to About"
        >
          <span className="relative h-10 w-px overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-1/2 bg-ice [animation:scroll-line_2s_ease-in-out_infinite]" />
          </span>
          Scroll
          <ArrowDown size={12} />
        </button>
        <button
          type="button"
          onClick={() => setAiOpen((o) => !o)}
          aria-expanded={aiOpen}
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-void/40 px-4 py-2 font-mono text-[10px] tracking-[0.22em] text-ice uppercase backdrop-blur-md hover:border-ice/60 hover:text-snow"
        >
          <Sparkles size={12} />
          {aiOpen ? 'Close AI' : 'Talk to my AI'}
        </button>
      </div>
      <Assistant open={aiOpen} onClose={() => setAiOpen(false)} />
    </section>
  )
}
