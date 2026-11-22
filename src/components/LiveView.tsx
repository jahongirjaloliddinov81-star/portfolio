import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Loader2, Minus, RotateCw } from 'lucide-react'
import type { Project } from '../data/projects'
import { gsap, lockScroll } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'

interface Props {
  project: Project
  /** Screen rect of the clicked card: the view grows out of it and shrinks back into it. */
  from: DOMRect | null
  initialImage: number
  onClose: () => void
  onDetails: () => void
}

/**
 * Fullscreen "app window" that shows the real, usable website inside the portfolio.
 * If the project's site doesn't allow embedding yet (`embeddable: false`),
 * it shows a fullscreen gallery of real screens instead.
 */
export function LiveView({ project, from, initialImage, onClose, onDetails }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const minBtn = useRef<HTMLButtonElement>(null)
  const [loading, setLoading] = useState(project.embeddable)
  const [img, setImg] = useState(Math.max(0, initialImage))
  const [nonce, setNonce] = useState(0)
  const closing = useRef(false)
  const reduced = prefersReducedMotion()

  const rectInset = (r: DOMRect) => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 10px)`

  // Grow from the card into fullscreen
  useLayoutEffect(() => {
    const el = root.current
    if (!el || reduced) return
    const tl = gsap.timeline()
    if (from) tl.fromTo(el, { clipPath: rectInset(from) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.9, ease: 'expo.inOut' })
    else tl.fromTo(el, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' })
    tl.fromTo(el.querySelectorAll('[data-chrome]'), { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.04 }, '-=0.35')
    return () => {
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    lockScroll(true)
    document.body.classList.add('live-open')
    const prev = document.activeElement as HTMLElement | null
    minBtn.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        minimize()
      }
    }
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('keydown', onKey)
      lockScroll(false)
      document.body.classList.remove('live-open')
      prev?.focus?.({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function minimize() {
    if (closing.current) return
    closing.current = true
    const el = root.current
    if (!el || reduced) return onClose()
    if (from) gsap.to(el, { clipPath: rectInset(from), duration: 0.8, ease: 'expo.inOut', onComplete: onClose })
    else gsap.to(el, { opacity: 0, scale: 0.96, duration: 0.4, ease: 'power3.in', onComplete: onClose })
  }


  const image = project.gallery[img] ?? project.preview

  return (
    <div ref={root} className="fixed inset-0 z-[85] flex flex-col bg-void" role="dialog" aria-modal="true" aria-label={`${project.title}, live website`} data-lenis-prevent>
      {/* Browser-style chrome */}
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-abyss px-3 sm:gap-3 sm:px-5">
        <button
          ref={minBtn}
          type="button"
          onClick={minimize}
          data-chrome
          className="flex h-9 items-center gap-2 rounded-full bg-snow pl-3 pr-4 font-mono text-[11px] tracking-[0.18em] text-void uppercase hover:bg-ice"
          aria-label="Minimize and return to the portfolio (Escape)"
          data-cursor="back"
        >
          <Minus size={16} />
          <span className="hidden sm:inline">Portfolio</span>
        </button>
        {project.embeddable && (
          <div data-chrome className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setLoading(true)
                setNonce((n) => n + 1)
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full text-mute hover:bg-white/5 hover:text-snow"
              aria-label="Reload from the home page"
            >
              <RotateCw size={15} />
            </button>
          </div>
        )}
        <div data-chrome className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-void px-4 py-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
          <span className="truncate font-mono text-[12px] text-snow/80">{project.urlLabel}</span>
          <span className="ml-auto hidden shrink-0 font-mono text-[10px] tracking-[0.18em] text-mute uppercase sm:inline">{project.title}</span>
        </div>
        <button
          type="button"
          data-chrome
          onClick={onDetails}
          className="hidden h-9 items-center rounded-full border border-line px-4 font-mono text-[11px] tracking-[0.18em] text-snow uppercase hover:border-ice/60 md:flex"
        >
          Details
        </button>
      </div>

      {/* Content */}
      <div className="relative min-h-0 flex-1 bg-white">
        {project.embeddable ? (
          <>
            <iframe
              key={nonce}
              src={project.url}
              title={`${project.title} live website`}
              className="h-full w-full border-0"
              allow="clipboard-write; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => setLoading(false)}
            />
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-void">
                <Loader2 size={22} className="animate-spin text-ice" />
                <p className="label">Loading {project.urlLabel}</p>
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full flex-col bg-void">
            <div className="relative min-h-0 flex-1 overflow-y-auto" data-lenis-prevent>
              <img key={image.src} src={image.src} alt={image.alt} className="mx-auto w-full max-w-[1440px]" />
            </div>
            <div className="flex shrink-0 items-center gap-3 overflow-x-auto border-t border-line bg-abyss px-4 py-3">
              {project.gallery.map((g, i) => (
                <button
                  key={g.src}
                  type="button"
                  onClick={() => setImg(i)}
                  aria-pressed={img === i}
                  className={`relative w-28 shrink-0 overflow-hidden rounded-[4px] border sm:w-36 ${img === i ? 'border-ice/70' : 'border-line opacity-60 hover:opacity-100'}`}
                >
                  <img src={g.src} alt={g.alt} className="aspect-[16/10] w-full object-cover object-top" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-void/90 to-transparent px-2 pb-1 pt-3 text-left font-mono text-[8px] tracking-[0.14em] text-snow uppercase">{g.label}</span>
                </button>
              ))}
              <p className="ml-auto hidden max-w-xs shrink-0 text-[12px] leading-snug text-mute lg:block">
                Screens from the live site. Live browsing here turns on once the site allows embedding.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
