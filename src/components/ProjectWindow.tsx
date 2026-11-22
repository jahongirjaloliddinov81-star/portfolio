import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Loader2, Maximize2, Minimize2, Minus, RotateCw } from 'lucide-react'
import { gsap, lockScroll } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { ui, useUI } from '../lib/store'

/**
 * Floating window over the still-spinning orbit. It grows out of the clicked tile and shrinks back into it.
 * Shows the real website in an iframe when the project allows embedding, otherwise a gallery of real screens.
 */
export function ProjectWindow() {
  const win = useUI((s) => s.win)
  const closing = useUI((s) => s.closing)
  if (!win) return null
  return <WindowInner key={win.project.id + win.imageIndex} closingSignal={closing} />
}

function WindowInner({ closingSignal }: { closingSignal: number }) {
  const win = ui.get().win!
  const { project, from } = win
  const panel = useRef<HTMLDivElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const minBtn = useRef<HTMLButtonElement>(null)
  const [img, setImg] = useState(Math.max(0, win.imageIndex))
  const [loading, setLoading] = useState(project.embeddable)
  const [nonce, setNonce] = useState(0)
  const [max, setMax] = useState(false)
  const closing = useRef(false)
  const firstSignal = useRef(closingSignal)
  const reduced = prefersReducedMotion()

  // Grow from the tile
  useLayoutEffect(() => {
    const el = panel.current
    if (!el || reduced) return
    const target = el.getBoundingClientRect()
    const tl = gsap.timeline()
    tl.fromTo(shade.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0)
    if (from) {
      tl.fromTo(
        el,
        {
          x: from.left + from.width / 2 - (target.left + target.width / 2),
          y: from.top + from.height / 2 - (target.top + target.height / 2),
          scaleX: from.width / target.width,
          scaleY: from.height / target.height,
          borderRadius: 4,
        },
        { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 18, duration: 0.95, ease: 'expo.inOut' },
        0,
      )
    } else {
      tl.fromTo(el, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' }, 0)
    }
    tl.fromTo(el.querySelectorAll('[data-chrome]'), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.03, ease: 'expo.out' }, '-=0.3')
    return () => {
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Close when the pill nav (or anything else) asks
  useEffect(() => {
    if (closingSignal !== firstSignal.current) close()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closingSignal])

  useEffect(() => {
    lockScroll(true)
    document.body.classList.add('live-open')
    const prev = document.activeElement as HTMLElement | null
    minBtn.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !ui.get().detail) {
        e.preventDefault()
        close()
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

  function close() {
    if (closing.current) return
    closing.current = true
    const el = panel.current
    if (!el || reduced) return ui.finishClose()
    const to = win.getRect?.() ?? from
    const now = el.getBoundingClientRect()
    const tl = gsap.timeline({ onComplete: () => ui.finishClose() })
    tl.to(shade.current, { opacity: 0, duration: 0.6 }, 0)
    if (to && now.width) {
      tl.to(
        el,
        {
          x: `+=${to.left + to.width / 2 - (now.left + now.width / 2)}`,
          y: `+=${to.top + to.height / 2 - (now.top + now.height / 2)}`,
          scaleX: to.width / now.width,
          scaleY: to.height / now.height,
          borderRadius: 4,
          duration: 0.8,
          ease: 'expo.inOut',
        },
        0,
      )
    } else tl.to(el, { opacity: 0, scale: 0.94, duration: 0.4 }, 0)
  }

  const image = project.gallery[img] ?? project.preview

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center" role="dialog" aria-modal="true" aria-label={`${project.title} window`} data-lenis-prevent>
      <div ref={shade} className="absolute inset-0 bg-void/55 backdrop-blur-[2px]" onClick={close} />
      <div
        ref={panel}
        className={`relative flex origin-center flex-col overflow-hidden border border-line bg-abyss shadow-[0_40px_120px_rgb(0_0_0/0.7),0_0_0_1px_rgb(139_216_255/0.06),0_0_80px_rgb(37_99_255/0.25)] will-change-transform ${
          max ? 'h-[100svh] w-screen rounded-none' : 'h-[min(78svh,780px)] w-[min(92vw,1240px)] rounded-[18px]'
        }`}
      >
        {/* Chrome */}
        <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-3 sm:px-4">
          <button
            ref={minBtn}
            type="button"
            data-chrome
            onClick={close}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-snow text-void hover:bg-ice"
            aria-label="Minimize back into the orbit (Escape)"
          >
            <Minus size={16} />
          </button>
          <button
            type="button"
            data-chrome
            onClick={() => setMax((m) => !m)}
            className="hidden h-8 w-8 items-center justify-center rounded-full border border-line text-mute hover:text-snow sm:flex"
            aria-label={max ? 'Exit full screen' : 'Full screen'}
            aria-pressed={max}
          >
            {max ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          {project.embeddable && (
            <button
              type="button"
              data-chrome
              onClick={() => {
                setLoading(true)
                setNonce((n) => n + 1)
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full text-mute hover:text-snow"
              aria-label="Reload from the home page"
            >
              <RotateCw size={14} />
            </button>
          )}
          <div data-chrome className="mx-1 flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-void px-3 py-1.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden="true" />
            <span className="truncate font-mono text-[12px] text-snow/80">{project.urlLabel}</span>
            <span className="ml-auto hidden shrink-0 font-mono text-[10px] tracking-[0.18em] text-mute uppercase sm:inline">
              {project.embeddable ? 'Live' : `${image.label} · ${img + 1}/${project.gallery.length}`}
            </span>
          </div>
          {!project.embeddable && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              data-chrome
              className="flex h-8 shrink-0 items-center rounded-full bg-[#2aabee] px-3 font-mono text-[10px] tracking-[0.18em] text-snow uppercase hover:brightness-110 sm:flex"
            >
              {project.liveLabel} ↗
            </a>
          )}
          <button
            type="button"
            data-chrome
            onClick={() => ui.openDetail(project)}
            className="h-8 rounded-full border border-line px-3 font-mono text-[10px] tracking-[0.18em] text-snow uppercase hover:border-ice/60"
          >
            Details
          </button>
        </div>

        {/* Content */}
        <div className="relative min-h-0 flex-1 bg-void">
          {project.embeddable ? (
            <>
              <iframe
                key={nonce}
                src={project.url}
                title={`${project.title} live website`}
                className="h-full w-full border-0 bg-white"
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
            <div className="flex h-full flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto" data-lenis-prevent>
                <img key={image.src} src={image.src} alt={image.alt} className="mx-auto w-full" />
              </div>
              <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-line bg-abyss px-3 py-2.5" role="group" aria-label="Screens" data-lenis-prevent>
                {project.gallery.map((g, i) => (
                  <button
                    key={g.src}
                    type="button"
                    onClick={() => setImg(i)}
                    aria-pressed={img === i}
                    aria-label={g.label}
                    className={`relative w-24 shrink-0 overflow-hidden rounded-[4px] border sm:w-32 ${img === i ? 'border-ice/70' : 'border-line opacity-55 hover:opacity-100'}`}
                  >
                    <img src={g.src} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
