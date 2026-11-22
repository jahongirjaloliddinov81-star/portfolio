import { useEffect, useRef } from 'react'
import { process } from '../data/content'
import { SectionHeading } from '../components/ui'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'

export function Process() {
  const list = useRef<HTMLOListElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = list.current
    if (!el) return
    if (prefersReducedMotion()) {
      el.querySelectorAll('[data-step]').forEach((it) => it.classList.add('is-active'))
      return
    }
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-step]'))
    const ctx = gsap.context(() => {
      gsap.fromTo(bar.current, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 65%', end: 'bottom 65%', scrub: true } })
      items.forEach((it) => {
        gsap.fromTo(
          it.querySelectorAll('[data-a]'),
          { y: 50, opacity: 0, filter: 'blur(6px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: it, start: 'top 80%' } },
        )
        ScrollTrigger.create({
          trigger: it,
          start: 'top 65%',
          end: 'bottom 65%',
          toggleClass: { targets: it, className: 'is-active' },
        })
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section id="process" className="relative bg-void py-28 sm:py-40" aria-label="Development process">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <SectionHeading index="06" label="How I work" title={<>Work <em>process</em></>} />
        <ol ref={list} className="relative mt-20 sm:ml-[8%]">
          <div className="absolute bottom-0 left-[11px] top-0 w-px bg-line" aria-hidden="true">
            <div ref={bar} className="h-full w-px origin-top bg-gradient-to-b from-electric via-neon to-ice" />
          </div>
          {process.map((s) => (
            <li key={s.n} data-step className="group relative grid gap-4 pb-20 pl-14 last:pb-0 sm:grid-cols-[180px_1fr] sm:gap-12 sm:pl-20">
              <span className="absolute left-0 top-3 flex h-6 w-6 items-center justify-center rounded-full border border-line bg-void transition-colors duration-500 group-[.is-active]:border-ice" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-mute transition-all duration-500 group-[.is-active]:scale-150 group-[.is-active]:bg-ice group-[.is-active]:shadow-[0_0_14px_#00a3ff]" />
              </span>
              <p data-a className="section-index pt-4">{s.n} —</p>
              <div>
                <h3 data-a className="font-display font-medium tracking-[-0.04em] text-[clamp(56px,9vw,136px)] leading-[0.95] text-snow/30 transition-colors duration-700 group-[.is-active]:text-snow">
                  {s.title}
                </h3>
                <p data-a className="mt-3 max-w-md text-[17px] leading-relaxed text-mute">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
