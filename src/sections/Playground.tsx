import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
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

  return (
    <>
      <section aria-label={t.playground.label} className="relative">
        {/* big counter and description, pinned on the left */}
        <div className="pointer-events-none px-5 pt-24 lg:fixed lg:inset-y-0 lg:left-0 lg:z-0 lg:w-[var(--rail)] lg:px-0 lg:pt-0">
          <p aria-label={`${tiles.length}`} className="text-[clamp(120px,40vw,200px)] font-normal leading-[0.8] tracking-[-0.07em] text-snow/[0.12] tabular-nums lg:absolute lg:left-4 lg:top-1/2 lg:-translate-y-1/2 lg:text-[clamp(160px,15vw,260px)]">
            {count}
          </p>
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
  return (
    <div role="dialog" aria-modal="true" aria-label={tile.shot.label} className="fixed inset-0 z-[120] flex flex-col bg-void/95 backdrop-blur-md" data-lenis-prevent>
      <div className="micro flex items-center justify-between px-5 py-4">
        <span className="text-snow/50">
          {String(index + 1).padStart(2, '0')} / {String(tiles.length).padStart(2, '0')}
        </span>
        <button type="button" onClick={onClose} className="flex items-center gap-1.5 text-snow" autoFocus>
          {t.close} <X size={14} />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-5">
        <img key={tile.shot.src} src={tile.shot.src} alt={tile.shot.caption} className="fade-up max-h-full max-w-full object-contain" />
        <button type="button" onClick={() => go(-1)} aria-label="Previous" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-void/60 text-snow">
          <ArrowLeft size={16} />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-void/60 text-snow">
          <ArrowRight size={16} />
        </button>
      </div>
      <div className="micro flex flex-wrap items-end justify-between gap-4 px-5 py-5">
        <div className="max-w-xl">
          <p className="text-snow/50">{tile.entry.title}</p>
          <p className="serif-caps mt-1 text-[28px]">{tile.shot.label}</p>
          <p className="mt-1 text-snow/60">
            {tile.shot.caption}
            {tile.shot.meta && <span> · {tile.shot.meta}</span>}
          </p>
        </div>
        <div className="flex gap-3">
          {tile.shot.url && (
            <a href={tile.shot.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-full border border-line px-4 py-2 text-snow">
              Link <ArrowUpRight size={12} />
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              onClose()
              navigate({ page: 'case', id: tile.entry.id })
            }}
            className="rounded-full bg-snow px-4 py-2 text-void hover:bg-accent"
          >
            {t.work.view}
          </button>
        </div>
      </div>
    </div>
  )
}
