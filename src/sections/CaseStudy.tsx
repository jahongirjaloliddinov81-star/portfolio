import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useEntries } from '../data/entries'
import { useI18n } from '../lib/i18n'
import { navigate } from '../lib/router'
import { getLenis } from '../lib/scroll'
import { sfx } from '../lib/sound'

/**
 * A project (or a collection) on its own page: facts on the left, every screen stacked in the middle
 * with what it shows, a thumbnail map on the right, and the title in big red letters in the corner.
 */
export function CaseStudy({ id }: { id: string }) {
  const { t } = useI18n()
  const c = t.caseStudy
  const entries = useEntries()
  const idx = Math.max(0, entries.findIndex((e) => e.id === id))
  const e = entries[idx]
  const next = entries[(idx + 1) % entries.length]
  const shots = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const io = new IntersectionObserver(
      (list) =>
        list.forEach((en) => {
          if (en.isIntersecting) setActive(Number((en.target as HTMLElement).dataset.i))
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    shots.current.forEach((el) => el && io.observe(el))
    // screens arrive out of focus and sharpen as they come into view
    const sharpen = new IntersectionObserver(
      (list) => list.forEach((en) => en.isIntersecting && en.target.classList.add('is-in')),
      { rootMargin: '0px 0px -12% 0px' },
    )
    shots.current.forEach((el) => el && sharpen.observe(el))
    return () => {
      io.disconnect()
      sharpen.disconnect()
    }
  }, [e.id])

  // reaching the end opens the next project, the way turning a page would
  const nextRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const el = nextRef.current
    if (!el || next.id === e.id) return
    let timer = 0
    const io = new IntersectionObserver(
      ([en]) => {
        clearTimeout(timer)
        if (en.intersectionRatio > 0.95) timer = window.setTimeout(() => navigate({ page: 'case', id: next.id }), 700)
      },
      { threshold: [0, 0.95, 1] },
    )
    io.observe(el)
    return () => {
      clearTimeout(timer)
      io.disconnect()
    }
  }, [e.id, next.id])

  const jump = (i: number) => {
    const el = shots.current[i]
    if (!el) return
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(el, { offset: -120, duration: 1.1 })
    else el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const facts = [
    [c.role, e.role],
    [c.launch, e.year],
    [c.status, e.status],
    [c.stack, e.stack],
  ].filter(([, v]) => v)

  return (
    <article aria-labelledby="case-title" className="relative">
      {/* Left facts column (fixed on desktop) */}
      <aside className="micro z-30 px-5 pt-24 lg:fixed lg:left-5 lg:top-[37%] lg:w-[min(22vw,300px)] lg:p-0">
        <button type="button" onClick={() => navigate({ page: 'work' })} className="mb-8 inline-flex items-center gap-1.5 text-snow/55 hover:text-snow lg:hidden">
          <ArrowLeft size={12} /> {c.back}
        </button>
        <h1 id="case-title" className="serif-caps text-[clamp(48px,12vw,72px)] text-accent lg:hidden">
          {e.title}
        </h1>
        <p className="mt-1 text-snow/50 lg:hidden">{e.kind}</p>
        <div className="mt-6 grid grid-cols-[66px_1fr] gap-x-3 gap-y-4 lg:mt-0">
          <span className="text-snow/45">{c.about}</span>
          <p className="max-w-[230px] text-snow/90">{e.about}</p>
          {facts.map(([k, v]) => (
            <div key={k} className="contents">
              <span className="text-snow/45">{k}</span>
              <span className="text-snow">{v}</span>
            </div>
          ))}
        </div>
        {e.url && (
          <a href={e.url} target="_blank" rel="noopener noreferrer" className="mt-9 inline-flex items-center gap-1.5 text-[18px] text-snow underline underline-offset-4 hover:text-accent lg:ml-[78px]">
            {c.visit} <ArrowRight size={14} />
          </a>
        )}
      </aside>

      {/* Screens */}
      <div className="px-5 pb-24 pt-10 lg:pl-[27.5vw] lg:pr-0 lg:pt-[47vh]">
        <div className="lg:w-[45vw]">
          {e.shots.map((s, i) => {
            const tall = s.src.includes('mobile')
            return (
              <figure
                key={s.src + i}
                ref={(el) => {
                  shots.current[i] = el
                }}
                data-i={i}
                className="shot-in mb-7"
              >
                <div className={`overflow-hidden border border-line bg-navy ${tall ? 'mx-auto max-w-[360px]' : ''}`}>
                  <img src={s.src} alt={s.caption} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" className="w-full" />
                </div>
                <figcaption className="micro mt-2 grid grid-cols-[36px_1fr] gap-x-2">
                  <span className="font-mono text-[10px] text-accent">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="text-snow">{s.label}</span>
                    {s.meta && <span className="text-snow/45"> · {s.meta}</span>}
                    <span className="mt-0.5 block text-snow/50">{s.caption}</span>
                    {s.url && (
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-snow underline underline-offset-4">
                        Link <ArrowUpRight size={11} />
                      </a>
                    )}
                  </span>
                </figcaption>
              </figure>
            )
          })}

          {e.project && (
            <section aria-label={c.features} className="mt-24 border-t border-line pt-10">
              <p className="micro text-snow/45">({c.features})</p>
              <div className="mt-8 grid gap-10 sm:grid-cols-2">
                {e.project.featureGroups.map((g) => (
                  <div key={g.title}>
                    <h3 className="serif-caps text-[24px]">{g.title}</h3>
                    <ul className="mt-3 space-y-1.5 text-[14px] leading-snug text-snow/65">
                      {g.items.map((it) => (
                        <li key={it} className="flex gap-2">
                          <span className="text-accent">/</span>
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {next.id !== e.id && (
            <button
              ref={nextRef}
              type="button"
              onClick={() => {
                sfx('click')
                navigate({ page: 'case', id: next.id })
              }}
              className="group mt-24 flex min-h-[78svh] w-full flex-col items-center justify-center text-center"
            >
              <span className="micro text-snow/55">{c.next}</span>
              <span className="serif-caps mt-4 text-[clamp(48px,7vw,110px)] leading-[0.9] text-accent transition-transform duration-500 group-hover:scale-[1.03]">{next.title}</span>
            </button>
          )}
        </div>
      </div>

      {/* Thumbnail map (desktop) */}
      <nav aria-label={`${e.title} ${c.screens}`} className="fixed right-5 top-1/2 z-30 hidden max-h-[70vh] -translate-y-1/2 flex-col gap-1.5 overflow-hidden lg:flex">
        {e.shots.map((s, i) => (
          <button
            key={s.src + i}
            type="button"
            onClick={() => jump(i)}
            aria-label={s.label}
            aria-current={i === active ? 'true' : undefined}
            className={`h-[26px] w-[42px] shrink-0 overflow-hidden border transition-all duration-300 ${i === active ? 'border-snow opacity-100' : 'border-transparent opacity-40 hover:opacity-80'}`}
          >
            <img src={s.src} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
          </button>
        ))}
      </nav>

      {/* Big red title in the corner (desktop) */}
      <p aria-hidden="true" className="serif-caps pointer-events-none fixed bottom-3 right-5 z-20 hidden whitespace-nowrap text-right text-[clamp(56px,7.6vw,140px)] leading-[0.8] text-accent lg:block">
        {e.title}
      </p>
    </article>
  )
}
