import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { site } from '../data/site'
import { lockScroll } from '../lib/scroll'
import { navigate, useRoute } from '../lib/router'
import { isSoundOn, onSoundChange, setSound, sfx } from '../lib/sound'
import { LANGS, useI18n } from '../lib/i18n'
import { prefersReducedMotion } from '../lib/env'
import { Assistant } from './Assistant'

export const sections = ['work', 'about', 'playground', 'contact'] as const
type SectionId = (typeof sections)[number]

const GLYPHS = '01<>/{}[]#$%&*+=?!'

/** Decode effect: letters scramble and settle, like text coming through a terminal. */
export function useScramble<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const run = () => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const final = el.dataset.text ?? el.textContent ?? ''
    el.dataset.text = final
    let frame = 0
    const total = 14
    const tick = () => {
      frame++
      el.textContent = final
        .split('')
        .map((ch, i) => (ch === ' ' || i < (frame / total) * final.length ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
        .join('')
      if (frame < total) requestAnimationFrame(tick)
      else el.textContent = final
    }
    tick()
  }
  return [ref, run] as const
}

function ScrambleLink({ label, active, onClick, onHover, className = '' }: { label: string; active: boolean; onClick: () => void; onHover?: () => void; className?: string }) {
  const [ref, run] = useScramble<HTMLSpanElement>()
  useEffect(() => {
    if (ref.current) {
      ref.current.textContent = label
      ref.current.dataset.text = label
    }
  }, [label, ref])
  return (
    <button type="button" onClick={onClick} onMouseEnter={() => {
        run()
        onHover?.()
      }} onFocus={run} aria-current={active ? 'true' : undefined} className={`group flex items-center gap-2 text-left ${className}`}>
      <span className={`inline-block overflow-hidden transition-[width] duration-500 ease-[var(--ease-cine)] ${active ? 'w-[1.1em]' : 'w-0'}`} aria-hidden="true">
        →
      </span>
      <span ref={ref} className={active ? 'text-snow' : 'text-snow/45 transition-colors group-hover:text-snow'}>
        {label}
      </span>
    </button>
  )
}

function useActiveSection(): SectionId {
  const r = useRoute()
  return r.page === 'case' ? 'work' : r.page
}

function SoundSwitch() {
  const { t } = useI18n()
  const [on, setOn] = useState(isSoundOn)
  useEffect(() => {
    const off = onSoundChange(() => setOn(isSoundOn()))
    return () => {
      off()
    }
  }, [])
  return (
    <button type="button" onClick={() => setSound(!on)} aria-pressed={on} className="flex items-center gap-1.5 text-snow/45 hover:text-snow">
      {t.sound} <span className="text-snow">{on ? t.on : t.off}</span>
      <span className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="w-[2px] bg-snow" style={{ height: on ? undefined : 2, animation: on ? `eq 0.9s ${i * 0.15}s ease-in-out infinite alternate` : 'none' }} />
        ))}
      </span>
    </button>
  )
}

function Credits({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open, onClose])
  return (
    <div
      role="dialog"
      aria-label={t.credits.title}
      aria-hidden={!open}
      className={`micro fixed bottom-0 left-0 z-[95] w-full border-t border-line bg-void p-5 transition-transform duration-700 ease-[var(--ease-cine)] sm:w-[420px] sm:border-r ${open ? 'translate-y-0' : 'pointer-events-none translate-y-full'}`}
    >
      <div className="mb-5 flex items-center justify-between">
        <p className="serif-caps text-[28px] text-accent">{t.credits.title}</p>
        <button type="button" onClick={onClose} tabIndex={open ? 0 : -1} className="text-snow">
          {t.close}
        </button>
      </div>
      <dl className="grid grid-cols-[130px_1fr] gap-y-2">
        {t.credits.rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-snow/45">{k}</dt>
            <dd className="text-snow">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Clock() {
  const { t } = useI18n()
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tashkent' }).format(new Date())
  const [now, setNow] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setNow(fmt()), 15000)
    return () => clearInterval(id)
  })
  return (
    <span className="tabular-nums">
      {t.city}, {now}
    </span>
  )
}

function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang } = useI18n()
  return (
    <div className={`flex items-center gap-2 ${className}`} role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`uppercase transition-colors ${lang === l ? 'text-snow underline decoration-accent underline-offset-4' : 'text-snow/40 hover:text-snow'}`}
        >
          {l}
        </button>
      ))}
    </div>
  )
}

export function Chrome({ ready }: { ready: boolean }) {
  const { t } = useI18n()
  const active = useActiveSection()
  const isCase = useRoute().page === 'case'
  const [menu, setMenu] = useState(false)
  const [ai, setAi] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      setProgress(max > 0 ? Math.round((scrollY / max) * 100) : 0)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (!menu) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      removeEventListener('keydown', onKey)
    }
  }, [menu])

  const [credits, setCredits] = useState(false)
  const go = (id: SectionId) => {
    setMenu(false)
    sfx('click')
    navigate({ page: id })
  }

  const show = ready ? 'opacity-100' : 'opacity-0'

  return (
    <>
      {/* Vertical wordmark (desktop) */}
      <a
        href="#/work"
        onClick={(e) => {
          e.preventDefault()
          go('work')
        }}
        aria-label={`${site.name}, back to the start`}
        className={`fixed left-5 top-5 z-50 hidden transition-opacity duration-700 lg:block ${show}`}
      >
        <span className="block whitespace-nowrap text-[28px] font-bold uppercase leading-none tracking-[-0.03em] text-snow [writing-mode:vertical-rl] rotate-180">
          Jahongir<sup className="text-[11px] text-accent">©</sup>
        </span>
      </a>
      <div className={`micro fixed bottom-5 left-5 z-50 hidden flex-col items-start gap-1 text-snow/40 transition-opacity duration-700 ${active === 'work' && !isCase ? '' : 'lg:flex'} ${show}`}>
        <button type="button" onClick={() => setCredits(true)} className="text-snow/60 hover:text-snow">
          {t.credits.open}
        </button>
        <span className="font-mono text-[10px]">©{new Date().getFullYear()}</span>
      </div>
      <Credits open={credits} onClose={() => setCredits(false)} />

      {/* Soft fade so content scrolling under the top bar stays out of the way */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-20 bg-gradient-to-b from-void via-void/90 to-transparent lg:h-24" aria-hidden="true" />

      {/* Top bar */}
      <header className={`micro pointer-events-none fixed inset-x-0 top-0 z-[60] px-5 pt-5 transition-opacity duration-700 ${show}`}>
        {/* Phone: menu bars, centred wordmark, languages */}
        <div className="flex items-center justify-between lg:hidden">
          <button type="button" onClick={() => setMenu(true)} className="pointer-events-auto flex h-8 w-8 flex-col justify-center gap-[5px]" aria-label={t.menu} aria-controls="mobile-menu" aria-expanded={menu}>
            <span className="block h-[1.5px] w-6 bg-snow" />
            <span className="block h-[1.5px] w-6 bg-snow" />
          </button>
          <a
            href="#/work"
            onClick={(e) => {
              e.preventDefault()
              go('work')
            }}
            className="pointer-events-auto absolute left-1/2 top-6 -translate-x-1/2 text-[20px] font-bold uppercase leading-none tracking-[-0.03em] text-snow"
          >
            Jahongir<sup className="ml-0.5 text-[9px] text-accent">©</sup>
          </a>
          <LangSwitch className="pointer-events-auto" />
        </div>

        {/* Desktop: columns placed across the width */}
        <div className="relative hidden lg:block">
          <div className="absolute left-12 top-0 leading-[1.35] text-snow/45">
            <p>©{new Date().getFullYear()}</p>
            <p>{t.city}, UZ</p>
            <p className="flex items-center gap-1.5 text-snow">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 [animation:pulse-dot_2s_ease-in-out_infinite]" aria-hidden="true" />
              {t.online}
            </p>
          </div>
          <div className="pointer-events-auto absolute left-[clamp(170px,13.5vw,200px)] top-0">
            <p className="text-snow/45">{t.menu}</p>
            <nav aria-label="Main" className="mt-3 flex flex-col">
              {sections.map((id) => (
                <ScrambleLink key={id} label={t.nav[id]} active={active === id} onClick={() => go(id)} onHover={() => sfx('tick')} className="menu-item text-[22px] leading-[1.02]" />
              ))}
            </nav>
          </div>
          <div className="pointer-events-auto absolute left-[38.5%] top-0">
            <SoundSwitch />
          </div>
          <div className="absolute left-[50.5%] top-0 leading-[1.35]">
            <p className="text-snow/45">{t.worldwide}</p>
            <p className="text-snow">
              <Clock />
            </p>
          </div>
          <div className="pointer-events-auto absolute right-0 top-0 flex items-start gap-8">
            <LangSwitch />
            <button type="button" onClick={() => setAi((o) => !o)} aria-expanded={ai} className="text-snow hover:text-accent">
              {ai ? t.closeAi : t.askAi}
            </button>
            <div className="text-right leading-[1.35]">
              <p className="text-snow/45">{t.inquiries}</p>
              {site.contact.email ? (
                <a href={`mailto:${site.contact.email}`} className="text-snow hover:text-accent">
                  {site.contact.email}
                </a>
              ) : (
                <a href={site.contact.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-snow hover:text-accent">
                  GitHub <ArrowUpRight size={11} />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Scroll indicator (desktop) */}
      <button
        type="button"
        onClick={() => (progress > 95 ? navigate({ page: 'work' }) : undefined)}
        className={`micro fixed bottom-5 z-50 hidden items-center gap-3 text-snow/45 transition-opacity duration-700 ${active === 'work' && !isCase ? '' : 'lg:flex'} ${show}`}
        style={{ left: 'calc(20px + 48px)' }}
        aria-label={progress > 95 ? t.backTop : t.scroll}
        tabIndex={progress > 95 ? 0 : -1}
      >
        <span className="relative h-8 w-px overflow-hidden bg-line" aria-hidden="true">
          <span className="absolute inset-x-0 top-0 h-1/2 bg-snow [animation:scroll-line_2s_ease-in-out_infinite]" />
        </span>
        <span>{progress > 95 ? t.backTop : t.scroll}</span>
        <span className="font-mono text-[10px] tabular-nums text-snow/30">{String(progress).padStart(3, '0')}%</span>
      </button>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-[85] flex flex-col bg-void px-5 pb-8 pt-5 transition-[clip-path] duration-700 ease-[var(--ease-cine)] lg:hidden ${menu ? '[clip-path:inset(0_0_0_0)]' : 'pointer-events-none [clip-path:inset(0_0_100%_0)]'}`}
        aria-hidden={!menu}
        data-lenis-prevent
      >
        <div className="micro flex items-center justify-between">
          <span className="text-[20px] font-bold uppercase leading-none tracking-[-0.03em]">
            Jahongir<sup className="ml-0.5 text-[9px] text-accent">®</sup>
          </span>
          <button type="button" onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1} className="text-snow">
            {t.close}
          </button>
        </div>
        <nav aria-label="Mobile" className="mt-auto flex flex-col gap-1">
          {sections.map((id, i) => (
            <button
              key={id}
              type="button"
              tabIndex={menu ? 0 : -1}
              onClick={() => go(id)}
              className={`menu-item flex items-baseline gap-3 text-left text-[clamp(44px,13vw,72px)] transition-all duration-700 ease-[var(--ease-cine)] ${menu ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'} ${active === id ? 'text-snow' : 'text-snow/45'}`}
              style={{ transitionDelay: menu ? `${120 + i * 60}ms` : '0ms' }}
            >
              <span className="font-mono text-[11px] font-normal text-accent">0{i + 1}</span>
              {t.nav[id]}
            </button>
          ))}
        </nav>
        <div className="micro mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-snow/60">
          <LangSwitch />
          <button
            type="button"
            tabIndex={menu ? 0 : -1}
            onClick={() => {
              setMenu(false)
              setAi(true)
            }}
            className="text-snow"
          >
            {t.askAi}
          </button>
          <Clock />
        </div>
      </div>

      <Assistant open={ai} onClose={() => setAi(false)} />
    </>
  )
}
