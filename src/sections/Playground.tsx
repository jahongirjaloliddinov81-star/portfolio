import { Boy } from '../components/Boy'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { useEntries, type Entry, type Shot } from '../data/entries'
import { useI18n } from '../lib/i18n'
import { navigate } from '../lib/router'
import { lockScroll } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { sfx } from '../lib/sound'
import { Lab } from './Lab'

interface Tile {
  shot: Shot
  entry: Entry
}

/** Columns drift at different speeds as you scroll. */
const SPEED = [0, -0.12, 0.06, -0.2]

export function Playground() {
  const { t } = useI18n()
  const entries = useEntries()
  const tiles: Tile[] = useMemo(() => {
    const all = entries.flatMap((entry) => entry.shots.map((shot) => ({ shot, entry })))
    // interleave entries so neighbouring tiles come from different projects
    return all.sort((a, b) => (hash(a.shot.src) % 97) - (hash(b.shot.src) % 97))
  }, [entries])

  const [cols, setCols] = useState(4)
  useEffect(() => {
    const fit = () => setCols(innerWidth < 640 ? 2 : innerWidth < 1024 ? 3 : 4)
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [])
  const columns = useMemo(() => {
    const out: Tile[][] = Array.from({ length: cols }, () => [])
    tiles.forEach((tile, i) => out[i % cols].push(tile))
    return out
  }, [tiles, cols])

  // parallax columns
  const colRefs = useRef<(HTMLDivElement | null)[]>([])
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (prefersReducedMotion()) return
    let raf = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const r = wrap.current?.getBoundingClientRect()
      if (!r) return
      const y = -r.top
      colRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `translate3d(0, ${(y * (SPEED[i] ?? 0)).toFixed(1)}px, 0)`
      })
    }
    loop()
    return () => cancelAnimationFrame(raf)
  }, [cols])

  // count up once
  const [count, setCount] = useState(0)
  useEffect(() => {
    const total = tiles.length
    if (prefersReducedMotion()) return setCount(total)
    let raf = 0
    const start = performance.now()
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 1400)
      setCount(Math.round(total * (1 - (1 - p) ** 3)))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [tiles.length])

  const [open, setOpen] = useState<number | null>(null)

  const scrolled = useScrolled(240)
  return (
    <>
      <section aria-label={t.playground.label} className="relative">
        {/* big counter and description, pinned on the left */}
        <div className="pointer-events-none px-5 pt-24 lg:fixed lg:inset-y-0 lg:left-0 lg:z-0 lg:w-[var(--rail)] lg:px-0 lg:pt-0">
          <p aria-label={`${tiles.length}`} className="text-[clamp(120px,40vw,200px)] font-normal leading-[0.8] tracking-[-0.07em] text-snow/[0.12] tabular-nums lg:absolute lg:left-4 lg:top-1/2 lg:-translate-y-1/2 lg:text-[clamp(160px,15vw,260px)]">
            {count}
          </p>
          {/* he crouches on top of the counter, and sits down to watch once you start scrolling */}
          <div className="absolute bottom-[calc(50%+clamp(60px,5.6vw,98px))] left-8 hidden lg:block">
            <Boy pose={scrolled ? 'sit' : 'crouch'} poses={['crouch', 'sit']} height={210} />
          </div>
          <p className="micro mt-4 max-w-[240px] text-snow/60 lg:absolute lg:bottom-16 lg:left-[68px] lg:mt-0 lg:max-w-[calc(var(--rail)-80px)]">{t.play.desc}</p>
        </div>

        <div ref={wrap} className="with-rail relative z-[1] pb-40 pr-3 pt-10 lg:pt-5">
          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {columns.map((col, ci) => (
              <div
                key={ci}
                ref={(el) => {
                  colRefs.current[ci] = el
                }}
                className="flex flex-col gap-3 will-change-transform"
                style={{ paddingTop: ci % 2 ? 80 : 0 }}
              >
                {col.map((tile) => {
                  const i = tiles.indexOf(tile)
                  const tall = tile.shot.src.includes('mobile')
                  return (
                    <button
                      key={tile.shot.src + i}
                      type="button"
                      onClick={() => {
                        sfx('click')
                        setOpen(i)
                      }}
                      onMouseEnter={() => sfx('tick')}
                      data-cursor="open"
                      className="group relative block overflow-hidden bg-navy text-left"
                    >
                      <img src={tile.shot.src} alt={tile.shot.caption} loading="lazy" decoding="async" className={`w-full object-cover object-top transition-transform duration-700 ease-[var(--ease-cine)] group-hover:scale-[1.04] ${tall ? 'aspect-[9/16]' : i % 5 === 2 ? 'aspect-[4/5]' : 'aspect-[16/10]'}`} />
                      <span className="micro pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-void via-void/85 to-transparent p-3 pt-8 transition-transform duration-500 ease-[var(--ease-cine)] group-hover:translate-y-0 group-focus-visible:translate-y-0">
                        <span className="block text-snow/50">{tile.entry.title}</span>
                        <span className="block text-snow">{tile.shot.label}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </section>
      <div className="relative z-[1] bg-void">
        <Lab />
      </div>
      {open !== null && <Lightbox tiles={tiles} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  )
}

function useScrolled(px: number) {
  const [v, setV] = useState(false)
  useEffect(() => {
    const on = () => setV(scrollY > px)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [px])
  return v
}

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function Lightbox({ tiles, index, onIndex, onClose }: { tiles: Tile[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const { t } = useI18n()
  const tile = tiles[index]
  const go = (d: number) => onIndex((index + d + tiles.length) % tiles.length)
  useEffect(() => {
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      removeEventListener('keydown', onKey)
    }
  })
  // the panel shows this screen beside a companion from the same project, as in the reference
  const sibling = tile.entry.shots.length > 1 ? tile.entry.shots[(tile.entry.shots.indexOf(tile.shot) + 1) % tile.entry.shots.length] : null
  return (
    <div role="dialog" aria-modal="true" aria-label={tile.shot.label} className="fixed inset-0 z-[190]" data-lenis-prevent>
      {/* the page stays visible behind, dimmed */}
      <button type="button" tabIndex={-1} aria-label={t.close} onClick={onClose} className="absolute inset-0 cursor-default bg-black/70 [animation:fade-in_0.5s_ease-out_both]" />

      {/* the panel */}
      <div className="absolute inset-x-3 inset-y-[7vh] flex flex-col bg-[#141414] ring-1 ring-white/[0.06] [animation:panel-in_0.7s_cubic-bezier(.2,1,.3,1)_both] lg:inset-x-[13.75vw] lg:inset-y-[6vh]">
        <div className="micro flex items-center justify-between px-5 pt-4 text-snow/50">
          <span>
            {String(index + 1).padStart(2, '0')} / {String(tiles.length).padStart(2, '0')}
          </span>
          <button type="button" onClick={onClose} className="flex items-center gap-1.5 text-snow hover:text-accent" autoFocus>
            {t.close} <X size={13} />
          </button>
        </div>
        <div key={tile.shot.src} className="flex min-h-0 flex-1 items-center justify-center gap-[3vw] px-[3.5vw] py-[3vh]">
          <img src={tile.shot.src} alt={tile.shot.caption} className="blur-in max-h-full min-w-0 max-w-full flex-1 object-contain shadow-[0_24px_60px_rgb(0_0_0/0.6)] lg:max-w-[46%]" />
          {sibling && (
            <img src={sibling.src} alt={sibling.caption} className="blur-in hidden max-h-full min-w-0 flex-1 object-contain shadow-[0_24px_60px_rgb(0_0_0/0.6)] [animation-delay:120ms] lg:block lg:max-w-[46%]" />
          )}
        </div>
        <div className="micro flex flex-wrap items-end justify-between gap-4 px-5 pb-4">
          <div className="max-w-xl">
            <p className="text-snow/50">{tile.entry.title}</p>
            <p className="mt-0.5 text-snow">{tile.shot.label}</p>
            <p className="mt-0.5 text-snow/55">
              {tile.shot.caption}
              {tile.shot.meta && <span> · {tile.shot.meta}</span>}
            </p>
          </div>
          <div className="flex gap-4">
            {tile.shot.url && (
              <a href={tile.shot.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-snow underline underline-offset-2">
                Link <ArrowUpRight size={12} />
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                onClose()
                navigate({ page: 'case', id: tile.entry.id })
              }}
              className="text-snow underline underline-offset-2 hover:text-accent"
            >
              {t.work.view}
            </button>
          </div>
        </div>
      </div>
      <button type="button" onClick={() => go(-1)} className="micro absolute bottom-1 left-3 py-3 pr-6 text-snow hover:text-accent sm:bottom-auto sm:left-5 sm:top-1/2 sm:-translate-y-1/2 sm:py-6">
        {t.cards.prev}
      </button>
      <button type="button" onClick={() => go(1)} className="micro absolute bottom-1 right-3 py-3 pl-6 text-snow hover:text-accent sm:bottom-auto sm:right-5 sm:top-1/2 sm:-translate-y-1/2 sm:py-6">
        {t.cards.next}
      </button>
    </div>
  )
}
