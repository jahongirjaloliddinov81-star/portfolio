import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { projects } from '../data/projects'
import { site } from '../data/site'
import { getTier, hasWebGL, prefersReducedMotion } from '../lib/env'
import { useInView } from '../hooks/useInView'
import { ui, useUI } from '../lib/store'
import type { OrbitHandle } from '../three/OrbitScene'

const OrbitScene = lazy(() => import('../three/OrbitScene'))

/** Every real screen from every project, in one list. */
const screens = projects.flatMap((p) => p.gallery.map((image, imageIndex) => ({ project: p, image, imageIndex })))

export function Projects() {
  const [ref, inView] = useInView<HTMLElement>('150px')
  const [webgl] = useState(() => hasWebGL())
  const [reduced] = useState(() => prefersReducedMotion())
  const [compact] = useState(() => getTier() === 'low')
  const [front, setFront] = useState(0)
  const handle = useRef<OrbitHandle | null>(null)
  const winOpen = useUI((s) => !!s.win)
  const srcs = useMemo(() => screens.map((s) => s.image.src), [])

  const open = useCallback((tile: number | null, screen: number, fallbackRect?: DOMRect | null) => {
    const s = screens[screen]
    const from = tile !== null ? handle.current?.rectOf(tile) ?? null : fallbackRect ?? null
    ui.openWindow({
      project: s.project,
      imageIndex: s.imageIndex,
      from,
      getRect: () => (tile !== null ? handle.current?.rectOf(tile) ?? null : fallbackRect ?? null),
    })
  }, [])

  const cur = screens[front]

  return (
    <section
      ref={ref}
      id="work"
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-void"
      aria-label="Selected work"
      onKeyDown={(e) => {
        if (winOpen) return
        if (e.key === 'ArrowRight') handle.current?.nudge(-1)
        if (e.key === 'ArrowLeft') handle.current?.nudge(1)
      }}
    >
      {/* blue atmosphere */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_52%,rgb(37_99_255/0.22),rgb(7_11_22/0.4)_55%,transparent_80%)]" />

      {/* Sphere */}
      <div className="absolute inset-0" data-cursor="drag">
        {webgl ? (
          <Suspense fallback={null}>
            <OrbitScene
              screens={srcs}
              active={inView}
              reduced={reduced}
              compact={compact}
              calm={winOpen}
              handle={handle}
              onFront={setFront}
              onOpen={(tile, screen) => open(tile, screen)}
            />
          </Suspense>
        ) : (
          <FlatGrid onOpen={(i, rect) => open(null, i, rect)} />
        )}
      </div>

      {/* Overlay HUD (does not block the sphere) */}
      <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1600px] flex-col justify-between px-5 pb-28 pt-20 sm:px-10 sm:pb-24 sm:pt-24 lg:pt-36">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h2 className="font-display font-medium tracking-[-0.04em] text-[clamp(30px,3.4vw,48px)] leading-none text-snow">Selected work</h2>
            <p className="mt-3 flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-mute uppercase">
              {site.availability.show ? (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 [animation:pulse-dot_2s_ease-in-out_infinite]" />
                  {site.availability.label}
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-neon" />
                  {projects.length} live projects · {screens.length} real screens
                </>
              )}
            </p>
          </div>
          <p className="hidden max-w-[260px] text-center font-mono text-[10px] leading-relaxed tracking-[0.18em] text-mute uppercase md:block">
            Real products. Real screens.
            <br />
            Spin it, then pick any screen.
          </p>
          <div className="text-right" aria-live="polite">
            <p className="font-mono text-[13px] tracking-[0.1em] text-snow tabular-nums">
              {String(front + 1).padStart(2, '0')} <span className="text-mute">/ {String(screens.length).padStart(2, '0')}</span>
            </p>
            <p className="mt-2 font-mono text-[10px] tracking-[0.18em] text-ice uppercase">
              {cur.project.title} · {cur.image.label}
            </p>
          </div>
        </div>
        <div className="flex items-end justify-between gap-6">
          <p className="hidden font-mono text-[10px] tracking-[0.18em] text-mute uppercase sm:block">Drag to spin · click a screen to open it</p>
          <p className="ml-auto text-right font-display font-medium tracking-[-0.04em] text-[clamp(22px,2.4vw,34px)] leading-none text-snow/90">
            Selected Work <span className="text-ice">in Orbit</span>
          </p>
        </div>
      </div>

      {/* Accessible way in, for keyboards and screen readers */}
      <div className="sr-only">
        <p>Projects:</p>
        {projects.map((p) => (
          <button key={p.id} type="button" onClick={() => open(null, screens.findIndex((s) => s.project.id === p.id), null)}>
            Open {p.title}
          </button>
        ))}
      </div>
    </section>
  )
}

/** Fallback when WebGL isn't available: a tidy wall of the same screens. */
function FlatGrid({ onOpen }: { onOpen: (i: number, rect: DOMRect) => void }) {
  return (
    <div className="absolute inset-0 grid grid-cols-3 content-center gap-2 overflow-hidden p-6 opacity-90 sm:grid-cols-5 lg:grid-cols-7">
      {screens.map((s, i) => (
        <button
          key={s.image.src}
          type="button"
          onClick={(e) => onOpen(i, e.currentTarget.getBoundingClientRect())}
          className="overflow-hidden rounded-[4px] border border-line hover:border-ice/60"
          aria-label={`${s.project.title}: ${s.image.label}`}
        >
          <img src={s.image.src} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover object-top" />
        </button>
      ))}
    </div>
  )
}
