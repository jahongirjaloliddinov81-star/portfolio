import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Hand, Keyboard, Maximize2 } from 'lucide-react'
import { globeCards, projects, type Project, type ProjectCategory } from '../data/projects'
import { gsap } from '../lib/scroll'
import { isTouch, prefersReducedMotion } from '../lib/env'
import { useInView } from '../hooks/useInView'
import { SectionHeading } from '../components/ui'
import { ProjectDetail } from '../components/ProjectDetail'
import { LiveView } from '../components/LiveView'

const CATEGORIES: ('ALL' | ProjectCategory)[] = ['ALL', 'WEB DEVELOPMENT', 'FULL-STACK DEVELOPMENT', 'DIGITAL PRODUCTS', 'EXPERIMENTS']
const DEG = Math.PI / 180

/** Spread N points over the sphere (Fibonacci), limited to a readable latitude band. */
function spherePoints(n: number) {
  const pts: { lat: number; lon: number }[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2 // -1..1
    const lat = Math.asin(y * 0.62) / DEG // keep cards in a readable band: max ≈ ±38°
    const lon = ((i * golden) / DEG) % 360
    pts.push({ lat, lon })
  }
  return pts
}

/** Direction of a card after the sphere rotation (rx around X, ry around Y). Returns z (facing). */
function facing(lat: number, lon: number, rx: number, ry: number) {
  // card direction before rotation
  const la = lat * DEG
  const lo = (lon + ry) * DEG
  const x = Math.cos(la) * Math.sin(lo)
  const y = Math.sin(la)
  const z = Math.cos(la) * Math.cos(lo)
  // rotate around X by rx
  const r = rx * DEG
  const z2 = y * Math.sin(r) + z * Math.cos(r)
  return { x, z: z2 }
}

export function Projects() {
  const [sectionRef, inView] = useInView<HTMLElement>('100px')
  const stage = useRef<HTMLDivElement>(null)
  const sphere = useRef<HTMLDivElement>(null)
  const cardEls = useRef<(HTMLButtonElement | null)[]>([])
  const rot = useRef({ x: -8, y: 0, zoom: 0 })
  const vel = useRef({ x: 0, y: 0 })
  const drag = useRef<{ id: number; x: number; y: number; moved: number } | null>(null)
  const idle = useRef(0)
  const [reduced] = useState(() => prefersReducedMotion())
  const [touch] = useState(() => isTouch())

  const [current, setCurrent] = useState(0)
  const currentRef = useRef(0)
  const tweening = useRef(false)
  useEffect(() => {
    currentRef.current = current
  }, [current])
  const [hoverProject, setHoverProject] = useState<string | null>(null)
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('ALL')
  const [open, setOpen] = useState<{ project: Project; from: DOMRect | null; imageIndex: number } | null>(null)
  const [radius, setRadius] = useState(300)
  const [live, setLive] = useState<{ project: Project; from: DOMRect | null; imageIndex: number } | null>(null)

  const points = useMemo(() => spherePoints(globeCards.length), [])

  // Responsive radius
  useEffect(() => {
    const fit = () => {
      const w = stage.current?.clientWidth ?? 600
      const h = stage.current?.clientHeight ?? 500
      setRadius(Math.round(Math.min(w * 0.34, h * 0.42, 300)))
    }
    fit()
    const ro = new ResizeObserver(fit)
    if (stage.current) ro.observe(stage.current)
    return () => ro.disconnect()
  }, [])

  // Animation loop: inertia, auto-rotation, transforms, per-card fade
  useEffect(() => {
    if (!inView) return
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const r = rot.current
      if (!drag.current) {
        r.y += vel.current.y
        r.x += vel.current.x
        vel.current.y *= 0.94
        vel.current.x *= 0.9
        idle.current += dt
        if (!reduced && idle.current > 2.5 && !open && !live) r.y += dt * 6 // gentle auto-rotate
      }
      r.x = Math.max(-40, Math.min(40, r.x))
      if (sphere.current) {
        sphere.current.style.transform = `translateZ(${-radius + r.zoom}px) rotateX(${r.x}deg) rotateY(${r.y}deg)`
      }
      let best = -1
      let bestZ = -2
      cardEls.current.forEach((el, i) => {
        if (!el) return
        const p = points[i]
        const f = facing(p.lat, p.lon, r.x, r.y)
        if (f.z > bestZ) {
          bestZ = f.z
          best = i
        }
        // cards on the far side are hidden completely (no ghost / mirrored duplicates)
        const vis = Math.max(0, Math.min(1, (f.z - 0.02) / 0.6))
        el.style.opacity = String(vis)
        el.style.visibility = vis > 0.01 ? 'visible' : 'hidden'
        el.style.pointerEvents = f.z > 0.15 ? 'auto' : 'none'
        el.tabIndex = f.z > 0.15 ? 0 : -1
      })
      if (best >= 0 && best !== currentRef.current && !tweening.current) {
        currentRef.current = best
        setCurrent(best)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [inView, points, radius, reduced, open, live])

  /** Rotate so card i faces the viewer. */
  const focusCard = useCallback(
    (i: number, zoom = 0) => {
      const p = points[i]
      const r = rot.current
      // target ry makes lon+ry = 0 (mod 360), choose the shortest path
      let ty = -p.lon
      ty += Math.round((r.y - ty) / 360) * 360
      const tx = Math.max(-40, Math.min(40, p.lat * 0.9))
      vel.current.x = vel.current.y = 0
      idle.current = 0
      tweening.current = true
      currentRef.current = i
      return gsap.to(r, { x: tx, y: ty, zoom, duration: reduced ? 0 : 1.1, ease: 'expo.inOut', onComplete: () => void (tweening.current = false) })
    },
    [points, reduced],
  )

  const openCard = (i: number) => {
    setCurrent(i)
    const card = globeCards[i]
    const tl = focusCard(i, reduced ? 0 : radius * 0.55)
    const done = () => {
      tweening.current = false
      const rect = cardEls.current[i]?.getBoundingClientRect() ?? null
      setOpen({ project: card.project, from: rect, imageIndex: card.project.gallery.indexOf(card.image) })
    }
    if (reduced) done()
    else tl.eventCallback('onComplete', done)
  }

  /** Fly the card to the front, then grow it into the fullscreen live view. */
  const openLive = (i: number) => {
    setCurrent(i)
    const card = globeCards[i]
    const tl = focusCard(i, reduced ? 0 : radius * 0.4)
    const done = () => {
      tweening.current = false
      const rect = cardEls.current[i]?.getBoundingClientRect() ?? null
      setLive({ project: card.project, from: rect, imageIndex: card.project.gallery.indexOf(card.image) })
    }
    if (reduced) done()
    else tl.eventCallback('onComplete', done)
  }

  const closeLive = () => {
    setLive(null)
    gsap.to(rot.current, { zoom: 0, duration: reduced ? 0 : 0.9, ease: 'expo.out' })
    requestAnimationFrame(() => cardEls.current[current]?.focus({ preventScroll: true }))
  }

  const closeDetail = () => {
    setOpen(null)
    gsap.to(rot.current, { zoom: 0, duration: reduced ? 0 : 1, ease: 'expo.out' })
    requestAnimationFrame(() => cardEls.current[current]?.focus({ preventScroll: true }))
  }

  const step = (d: number) => {
    const n = (current + d + globeCards.length) % globeCards.length
    setCurrent(n)
    focusCard(n)
  }

  // Drag / touch to rotate
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }
    idle.current = 0
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    d.moved += Math.abs(dx) + Math.abs(dy)
    if (d.moved > 6 && !stage.current?.hasPointerCapture(e.pointerId)) stage.current?.setPointerCapture(e.pointerId)
    d.x = e.clientX
    d.y = e.clientY
    const k = 0.32
    rot.current.y += dx * k
    rot.current.x -= dy * k * 0.6
    vel.current.y = dx * k * 0.5
    vel.current.x = -dy * k * 0.3
  }
  const onPointerUp = (e: React.PointerEvent) => {
    if (drag.current?.id === e.pointerId) {
      if (stage.current?.hasPointerCapture(e.pointerId)) stage.current.releasePointerCapture(e.pointerId)
      // keep `moved` around for the click handler
      const moved = drag.current.moved
      drag.current = null
      wasDrag.current = moved > 6
    }
  }
  const wasDrag = useRef(false)

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (open || live) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      step(1)
      cardEls.current[(current + 1) % globeCards.length]?.focus({ preventScroll: true })
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      step(-1)
      cardEls.current[(current - 1 + globeCards.length) % globeCards.length]?.focus({ preventScroll: true })
    } else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault()
      openLive(current)
    }
  }

  const currentCard = globeCards[current]
  const screenIndex = currentCard.project.gallery.indexOf(currentCard.image)
  const dimmed = (p: Project) => (category !== 'ALL' && !p.categories.includes(category)) || (hoverProject !== null && hoverProject !== p.id)

  return (
    <section ref={sectionRef} id="projects" className="relative overflow-hidden bg-abyss py-24 sm:py-28" aria-label="Projects">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_60%_55%,rgb(37_99_255/0.22),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-void to-transparent" />

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <SectionHeading index="01" label="Selected work" title={<>Project orbit</>} titleClassName="text-[clamp(44px,6vw,92px)]" />
          <div className="max-w-sm lg:pb-4">
            <p className="text-[15px] leading-relaxed text-mute">
              Every card is a real screen from a live project. Drag the globe to explore, click a card to open the website fullscreen right here, or open the full details to see every feature.
            </p>
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {CATEGORIES.map((c) => {
                const count = c === 'ALL' ? projects.length : projects.filter((p) => p.categories.includes(c)).length
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={category === c}
                    onClick={() => setCategory(c)}
                    className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] transition-colors duration-300 ${
                      category === c ? 'border-ice/60 bg-ice/10 text-snow' : 'border-line text-mute hover:text-snow'
                    }`}
                  >
                    {c} <span className="text-electric">{String(count).padStart(2, '0')}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 grid items-center gap-10 lg:grid-cols-[260px_minmax(0,1fr)_260px] xl:grid-cols-[300px_minmax(0,1fr)_300px]">
          {/* Project index (left) */}
          <ol className="order-2 flex flex-col gap-1 lg:order-1" aria-label="Projects list">
            {projects.map((p) => {
              const first = globeCards.findIndex((c) => c.project.id === p.id)
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className={`group flex w-full items-baseline gap-4 border-b border-line py-4 text-left transition-opacity duration-300 ${dimmed(p) && hoverProject !== p.id ? 'opacity-40' : ''}`}
                    onMouseEnter={() => setHoverProject(p.id)}
                    onMouseLeave={() => setHoverProject(null)}
                    onFocus={() => setHoverProject(p.id)}
                    onBlur={() => setHoverProject(null)}
                    onClick={() => openCard(first)}
                    aria-label={`${p.title}: open full project details`}
                    data-cursor="details"
                  >
                    <span className="section-index">{p.index}</span>
                    <span className="flex-1">
                      <span className="block font-display text-2xl tracking-[-0.02em] text-snow transition-colors group-hover:text-ice">{p.title}</span>
                      <span className="mt-1 block font-mono text-[10px] tracking-[0.18em] text-mute uppercase">
                        {p.categories[0]} · {p.year}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-emerald-300 uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {p.status}
                    </span>
                  </button>
                </li>
              )
            })}
            <li className="pt-4 font-mono text-[10px] leading-relaxed tracking-[0.18em] text-mute uppercase">
              More projects join the orbit as they launch.
            </li>
          </ol>

          {/* Globe */}
          <div className="order-1 lg:order-2">
            <div
              ref={stage}
              className="relative mx-auto aspect-[5/4] w-full max-w-[820px] touch-pan-y select-none outline-none [perspective:1400px]"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={onKeyDown}
              role="group"
              aria-roledescription="3D project globe"
              aria-label="Project globe. Use arrow keys to move between screens. Enter opens the live website fullscreen."
              data-cursor="drag"
            >
              {/* atmosphere */}
              <div className="pointer-events-none absolute inset-[14%] rounded-full bg-[radial-gradient(circle,rgb(0_163_255/0.16),transparent_65%)] blur-2xl" />
              <div
                ref={sphere}
                className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]"
              >
                <Wireframe radius={radius} />
                {globeCards.map((c, i) => {
                  const p = points[i]
                  const w = Math.round(radius * 0.74)
                  const h = Math.round(w * 0.625)
                  const isCurrent = i === current
                  return (
                    <button
                      key={c.key}
                      type="button"
                      ref={(el) => {
                        cardEls.current[i] = el
                      }}
                      className={`group absolute left-0 top-0 block overflow-hidden rounded-[6px] border bg-navy text-left transition-[border-color,box-shadow,scale] duration-500 [backface-visibility:hidden] focus-visible:outline-none ${
                        isCurrent ? 'border-ice/70 shadow-[0_0_40px_rgb(0_163_255/0.35)]' : 'border-line'
                      } ${dimmed(c.project) ? 'saturate-0 brightness-50' : ''} hover:scale-110`}
                      style={{
                        width: w,
                        height: h,
                        marginLeft: -w / 2,
                        marginTop: -h / 2,
                        transform: `rotateY(${p.lon}deg) rotateX(${-p.lat}deg) translateZ(${radius}px)`,
                      }}
                      aria-label={`${c.project.title}, ${c.image.label} screen. Open the live website fullscreen.`}
                      onFocus={() => {
                        if (current !== i) {
                          setCurrent(i)
                          focusCard(i)
                        }
                      }}
                      onClick={() => {
                        if (wasDrag.current) {
                          wasDrag.current = false
                          return
                        }
                        openLive(i)
                      }}
                      data-cursor="visit"
                    >
                      <img src={c.image.src} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover object-top transition-transform duration-700 [backface-visibility:hidden] group-hover:scale-105" />
                      <span className="absolute right-1.5 top-1.5 flex items-center gap-1 rounded-full bg-void/80 px-2 py-0.5 font-mono text-[8px] tracking-[0.14em] text-ice uppercase opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                        Open <Maximize2 size={9} />
                      </span>
                      <span className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/10 to-transparent" />
                      {w >= 150 && (
                      <span className="absolute inset-x-2 bottom-1.5 flex items-center justify-between font-mono text-[9px] tracking-[0.14em] text-snow uppercase">
                        <span>{c.project.title}</span>
                        <span className="text-ice">{c.image.label}</span>
                      </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Current card info + controls (right) */}
          <div className="order-3 flex flex-col gap-6" aria-live="polite">
            <div>
              <p className="label">
                Project {currentCard.project.index} / {String(projects.length).padStart(2, '0')} · Screen {screenIndex + 1} of {currentCard.project.gallery.length}
              </p>
              <p className="mt-3 font-display text-3xl tracking-[-0.02em] text-snow">{currentCard.project.title}</p>
              <p className="mt-1 text-sm text-mute">{currentCard.image.label} · {currentCard.project.shortDescription}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => step(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-snow hover:border-ice/50" aria-label="Previous card">
                <ArrowLeft size={16} />
              </button>
              <button type="button" onClick={() => step(1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-snow hover:border-ice/50" aria-label="Next card">
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openLive(current)}
                className="inline-flex items-center gap-2 rounded-full bg-snow px-5 py-3 font-mono text-[11px] tracking-[0.2em] text-void uppercase hover:bg-ice"
                data-cursor="visit"
              >
                Open live site <Maximize2 size={13} />
              </button>
              <button
                type="button"
                onClick={() => openCard(current)}
                className="rounded-full border border-line px-5 py-3 font-mono text-[11px] tracking-[0.2em] text-snow uppercase hover:border-ice/60"
              >
                Full details
              </button>
            </div>
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-mute uppercase">
              {touch ? <Hand size={12} /> : <Keyboard size={12} />}
              {touch ? 'Swipe to rotate · tap a card to open' : 'Drag · ← → · Enter opens · Esc returns'}
            </p>
          </div>
        </div>
      </div>

      {open && (
        <ProjectDetail
          project={open.project}
          from={open.from}
          initialImage={open.imageIndex}
          onClose={closeDetail}
          onNavigate={(p) => setOpen({ project: p, from: null, imageIndex: 0 })}
          onLive={(p) => setLive({ project: p, from: null, imageIndex: 0 })}
        />
      )}
      {live && (
        <LiveView
          key={live.project.id}
          project={live.project}
          from={live.from}
          initialImage={live.imageIndex}
          onClose={closeLive}
          onDetails={() => {
            const p = live.project
            setLive(null)
            setOpen({ project: p, from: null, imageIndex: 0 })
          }}
        />
      )}
    </section>
  )
}

/** Latitude / longitude rings that give the globe its structure. */
function Wireframe({ radius }: { radius: number }) {
  const lats = [-60, -30, 0, 30, 60]
  const lons = [0, 30, 60, 90, 120, 150]
  return (
    <div className="pointer-events-none absolute left-0 top-0 [transform-style:preserve-3d]" aria-hidden="true">
      {lats.map((lat) => {
        const r = radius * Math.cos(lat * DEG)
        return (
          <div
            key={`lat${lat}`}
            className={`absolute rounded-full border ${lat === 0 ? 'border-neon/40' : 'border-ice/15'}`}
            style={{
              width: r * 2,
              height: r * 2,
              marginLeft: -r,
              marginTop: -r,
              transform: `translateY(${-radius * Math.sin(lat * DEG)}px) rotateX(90deg)`,
            }}
          />
        )
      })}
      {lons.map((lon) => (
        <div
          key={`lon${lon}`}
          className="absolute rounded-full border border-ice/10"
          style={{ width: radius * 2, height: radius * 2, marginLeft: -radius, marginTop: -radius, transform: `rotateY(${lon}deg)` }}
        />
      ))}
      {/* core glow */}
      <div
        className="absolute rounded-full bg-[radial-gradient(circle,rgb(0_163_255/0.5),rgb(37_99_255/0.08)_45%,transparent_70%)]"
        style={{ width: radius * 0.9, height: radius * 0.9, marginLeft: -radius * 0.45, marginTop: -radius * 0.45 }}
      />
    </div>
  )
}
