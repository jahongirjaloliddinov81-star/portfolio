import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react'
import { GithubIcon } from './BrandIcons'
import { projects, type Project } from '../data/projects'
import { gsap, lockScroll } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'

interface Props {
  project: Project
  /** Screen rect of the card that was clicked; the panel expands from it. */
  from: DOMRect | null
  initialImage: number
  onClose: () => void
  onNavigate: (p: Project) => void
  /** Open the project fullscreen inside the portfolio. */
  onLive: (p: Project) => void
}

export function ProjectDetail({ project, from, initialImage, onClose, onNavigate, onLive }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const [img, setImg] = useState(Math.max(0, initialImage))
  const [closing, setClosing] = useState(false)
  const reduced = prefersReducedMotion()
  const idx = projects.findIndex((p) => p.id === project.id)
  const prev = projects[(idx - 1 + projects.length) % projects.length]
  const next = projects[(idx + 1) % projects.length]

  // Expand from the clicked card
  useLayoutEffect(() => {
    const el = panel.current
    if (!el) return
    if (reduced) return
    if (from) {
      const top = from.top
      const right = innerWidth - from.right
      const bottom = innerHeight - from.bottom
      const left = from.left
      gsap.fromTo(
        el,
        { clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round 8px)` },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1, ease: 'expo.inOut' },
      )
    } else {
      gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5 })
    }
    gsap.fromTo(el.querySelectorAll('[data-d]'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.05, delay: from ? 0.55 : 0.1 })
  }, [project.id, from, reduced])

  useEffect(() => {
    setImg(Math.max(0, initialImage))
    scroller.current?.scrollTo({ top: 0 })
  }, [project.id, initialImage])

  // Focus, scroll lock, Escape and focus trap
  useEffect(() => {
    lockScroll(true)
    const prevFocus = document.activeElement as HTMLElement | null
    closeBtn.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      } else if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      lockScroll(false)
      prevFocus?.focus?.({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function close() {
    if (closing) return
    setClosing(true)
    const el = panel.current
    if (!el || reduced) return onClose()
    gsap.to(el, { opacity: 0, scale: 0.98, duration: 0.45, ease: 'power3.in', onComplete: onClose })
  }

  const image = project.gallery[img] ?? project.preview
  const totalFeatures = project.featureGroups.reduce((n, g) => n + g.items.length, 0)

  return (
    <div
      ref={panel}
      className="fixed inset-0 z-[80] bg-void"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-title"
      data-lenis-prevent
    >
      <div ref={scroller} className="h-full overflow-y-auto overscroll-contain" data-lenis-prevent>
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-void/80 px-5 py-4 backdrop-blur-xl sm:px-10">
          <p className="label">
            <span className="text-neon">{project.index}</span> / Project
          </p>
          <div className="flex items-center gap-2">
            {projects.length > 2 && (
              <button type="button" onClick={() => onNavigate(prev)} className="hidden h-10 items-center gap-2 rounded-full border border-line px-4 font-mono text-[10px] tracking-[0.18em] text-mute uppercase hover:text-snow sm:flex" aria-label={`Previous project: ${prev.title}`}>
              <ArrowLeft size={14} /> {prev.title}
            </button>
            )}
            <button type="button" onClick={() => onNavigate(next)} className="hidden h-10 items-center gap-2 rounded-full border border-line px-4 font-mono text-[10px] tracking-[0.18em] text-mute uppercase hover:text-snow sm:flex" aria-label={`Next project: ${next.title}`}>
              {next.title} <ArrowRight size={14} />
            </button>
            <button ref={closeBtn} type="button" onClick={close} className="flex h-10 w-10 items-center justify-center rounded-full bg-snow text-void hover:bg-ice" aria-label="Close project (Escape)" data-cursor="close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-[1440px] px-5 pb-24 pt-10 sm:px-10">
          {/* Title */}
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div data-d className="flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/30 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-emerald-300 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {project.status}
                </span>
                {project.categories.map((c) => (
                  <span key={c} className="label">{c}</span>
                ))}
              </div>
              <h2 id="project-title" data-d className="display mt-6 text-[clamp(52px,10vw,150px)] text-snow">
                {project.title}
              </h2>
              <p data-d className="mt-4 max-w-2xl font-display text-xl text-mute sm:text-2xl">{project.shortDescription}</p>
            </div>
            <div data-d className="flex flex-wrap gap-3">
              <button type="button" onClick={() => onLive(project)} className="group inline-flex items-center gap-3 rounded-full bg-electric px-6 py-4 font-mono text-[11px] tracking-[0.2em] text-snow uppercase hover:bg-neon" data-cursor="visit">
                {project.liveLabel}
                <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 rounded-full border border-line px-6 py-4 font-mono text-[11px] tracking-[0.2em] text-snow uppercase hover:border-ice/50">
                  <GithubIcon size={16} /> Code
                </a>
              )}
            </div>
          </div>

          {/* Large preview + gallery */}
          <div data-d className="mt-12">
            <button type="button" onClick={() => onLive(project)} className="group relative block w-full overflow-hidden text-left rounded-md border border-line bg-navy" aria-label={`Open ${project.urlLabel} fullscreen`} data-cursor="visit">
              <div className="flex items-center gap-2 border-b border-line bg-abyss px-4 py-2.5">
                <span className="h-2 w-2 rounded-full bg-mute/40" />
                <span className="h-2 w-2 rounded-full bg-mute/40" />
                <span className="h-2 w-2 rounded-full bg-mute/40" />
                <span className="ml-3 truncate font-mono text-[11px] text-mute">{project.urlLabel}</span>
              </div>
              <img
                key={image.src}
                src={image.src}
                alt={image.alt}
                className="aspect-[16/10] w-full object-cover object-top transition-[transform,filter] duration-[1.2s] ease-[var(--ease-cine)] group-hover:scale-[1.02] group-hover:[filter:saturate(1.15)_contrast(1.05)]"
              />
            </button>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2" role="group" aria-label="Screens">
              {project.gallery.map((g, i) => (
                <button
                  key={g.src}
                  type="button"
                  onClick={() => setImg(i)}
                  aria-pressed={img === i}
                  className={`relative w-36 shrink-0 overflow-hidden rounded-[4px] border transition-colors sm:w-44 ${img === i ? 'border-ice/70' : 'border-line opacity-60 hover:opacity-100'}`}
                >
                  <img src={g.src} alt={g.alt} loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-void/90 to-transparent px-2 pb-1 pt-4 text-left font-mono text-[9px] tracking-[0.14em] text-snow uppercase">{g.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Story */}
          <div className="mt-20 grid gap-16 lg:grid-cols-[1fr_1.2fr]">
            <div data-d>
              <p className="label mb-5">Overview</p>
              {project.longDescription.map((t) => (
                <p key={t.slice(0, 20)} className="mb-5 text-lg leading-relaxed text-snow/90">{t}</p>
              ))}
              <p className="label mb-4 mt-12">Built with</p>
              <ul className="flex flex-wrap gap-2">
                {project.technologies.map((t) => (
                  <li key={t} className="rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-ice">{t}</li>
                ))}
              </ul>
            </div>
            <div className="grid gap-10">
              {[
                ['Product concept', project.concept],
                ['Design direction', project.design],
                ['Development', project.development],
              ].map(([k, v]) => (
                <div data-d key={k} className="border-t border-line pt-6">
                  <p className="label mb-3">{k}</p>
                  <p className="text-[15px] leading-relaxed text-mute">{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Every feature, grouped */}
          <div className="mt-24" aria-labelledby="features-title">
            <div data-d className="flex flex-col justify-between gap-6 border-t border-line pt-10 sm:flex-row sm:items-end">
              <div>
                <p className="label">Everything it does</p>
                <h3 id="features-title" className="display mt-4 text-[clamp(36px,5vw,72px)] text-snow">
                  {totalFeatures} features, {project.featureGroups.length} areas
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onLive(project)}
                className="group inline-flex items-center gap-3 self-start rounded-full border border-line px-5 py-3 font-mono text-[11px] tracking-[0.2em] text-snow uppercase hover:border-ice/60 sm:self-auto"
                data-cursor="visit"
              >
                Use it live <Maximize2 size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
            </div>
            <div className="mt-10 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
              {project.featureGroups.map((g, gi) => (
                <section data-d key={g.title} className="bg-void p-6 sm:p-8" aria-label={g.title}>
                  <div className="flex items-baseline justify-between gap-4">
                    <h4 className="font-display text-xl tracking-[-0.01em] text-snow">{g.title}</h4>
                    <span className="section-index">
                      {String(gi + 1).padStart(2, '0')} · {g.items.length}
                    </span>
                  </div>
                  <ul className="mt-5 grid gap-3">
                    {g.items.map((f) => (
                      <li key={f} className="flex gap-3 text-[14px] leading-snug text-snow/80">
                        <span className="mt-[8px] h-px w-3 shrink-0" style={{ backgroundColor: project.accent }} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>

          {/* Next */}
          <button type="button" onClick={() => onNavigate(next)} className="group mt-24 flex w-full items-end justify-between border-t border-line pt-10 text-left" data-cursor="next">
            <span>
              <span className="label">Next project</span>
              <span className="display mt-3 block text-[clamp(40px,7vw,100px)] text-snow transition-colors group-hover:text-ice">{next.title}</span>
            </span>
            <ArrowRight size={40} className="mb-4 text-ice transition-transform duration-500 group-hover:translate-x-2" />
          </button>
        </div>
      </div>
    </div>
  )
}
