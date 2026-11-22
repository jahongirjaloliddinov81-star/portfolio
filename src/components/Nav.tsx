import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Plus, X } from 'lucide-react'
import { navItems, site } from '../data/site'
import { gsap, scrollToId, lockScroll } from '../lib/scroll'
import { ui, useUI } from '../lib/store'
import { prefersReducedMotion } from '../lib/env'

/** Top-left mark, bottom floating pill nav (morphs while a project window is open), left section rail. */
export function Nav() {
  const [active, setActive] = useState('home')
  const [menu, setMenu] = useState(false)
  const win = useUI((s) => s.win)

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    railItems.forEach((n) => {
      const el = document.getElementById(n.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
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

  const go = (id: string) => {
    setMenu(false)
    requestAnimationFrame(() => scrollToId(id))
  }

  return (
    <>
      {/* Top-left mark */}
      <a
        href="#home"
        onClick={(e) => {
          e.preventDefault()
          go('home')
        }}
        className="fixed left-5 top-5 z-50 font-display font-medium tracking-[-0.04em] text-[22px] leading-none text-snow mix-blend-difference sm:left-10 sm:top-7"
        aria-label={`${site.name}, back to top`}
      >
        Jahongir<span className="text-ice">.</span>
      </a>
      <span className="pointer-events-none fixed right-5 top-6 z-50 hidden font-mono text-[10px] tracking-[0.22em] text-mute uppercase sm:right-10 sm:top-8 sm:block">
        {site.brand}
      </span>

      <SectionRail active={active} go={go} />

      {/* Bottom pill */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-5 z-[75] flex justify-center px-4">
        <Pill win={win ? { title: win.project.title } : null} active={active} go={go} onMenu={() => setMenu(true)} />
      </nav>

      {/* Full menu (the + button) */}
      <div
        className={`fixed inset-0 z-[74] flex flex-col justify-center bg-void/95 px-6 backdrop-blur-xl transition-[opacity,visibility] duration-500 sm:px-16 ${
          menu ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        aria-hidden={!menu}
        id="site-menu"
      >
        <button type="button" onClick={() => setMenu(false)} className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-line text-snow sm:right-10" aria-label="Close menu" tabIndex={menu ? 0 : -1}>
          <X size={18} />
        </button>
        <ul className="flex flex-col gap-1">
          {railItems.map((n, i) => (
            <li key={n.id} className={`transition-all duration-700 ease-[var(--ease-cine)] ${menu ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`} style={{ transitionDelay: menu ? `${60 + i * 50}ms` : '0ms' }}>
              <a
                href={`#${n.id}`}
                tabIndex={menu ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault()
                  go(n.id)
                }}
                className="group flex items-baseline gap-5 py-1"
              >
                <span className="section-index w-8">{String(i + 1).padStart(2, '0')}</span>
                <span className={`font-display font-medium tracking-[-0.04em] text-[clamp(44px,8vw,96px)] leading-[1.05] transition-colors ${active === n.id ? 'text-ice' : 'text-snow group-hover:text-ice'}`}>{n.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

export const railItems = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Toolkit' },
  { id: 'lab', label: 'Lab' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: "Let's talk" },
] as const

function Pill({ win, active, go, onMenu }: { win: { title: string } | null; active: string; go: (id: string) => void; onMenu: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const mode = win ? 'project' : 'nav'
  const last = useRef(mode)

  // Smoothly morph width/content when switching modes
  useLayoutEffect(() => {
    const el = box.current
    if (!el || last.current === mode || prefersReducedMotion()) {
      last.current = mode
      return
    }
    last.current = mode
    gsap.fromTo(el.children, { y: 10, opacity: 0, filter: 'blur(6px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out', stagger: 0.03 })
  }, [mode])

  const project = ui.get().win?.project
  return (
    <div ref={box} className="glass flex items-center gap-1 rounded-full p-1.5 shadow-[0_20px_60px_rgb(0_0_0/0.6)]">
      {win && project ? (
        <>
          <button type="button" onClick={() => ui.requestClose()} className="flex h-10 w-10 items-center justify-center rounded-full bg-snow text-void hover:bg-ice" aria-label="Close project window">
            <X size={16} />
          </button>
          <span className="px-3 font-display font-medium tracking-[-0.04em] text-xl text-snow">{win.title}</span>
          <span className="h-5 w-px bg-line" aria-hidden="true" />
          <button type="button" onClick={() => ui.openDetail(project)} className="flex items-center gap-1.5 rounded-full px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-snow uppercase hover:bg-white/5">
            Details <ArrowUpRight size={13} />
          </button>
        </>
      ) : (
        <>
          <button type="button" onClick={onMenu} className="flex h-10 w-10 items-center justify-center rounded-full bg-snow text-void hover:bg-ice" aria-label="Open menu" aria-controls="site-menu">
            <Plus size={16} />
          </button>
          {navItems.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => {
                e.preventDefault()
                go(n.id)
              }}
              aria-current={active === n.id ? 'true' : undefined}
              className={`hidden rounded-full px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] uppercase transition-colors sm:block ${
                active === n.id ? 'bg-white/10 text-snow' : 'text-mute hover:text-snow'
              }`}
            >
              {n.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault()
              go('contact')
            }}
            className="rounded-full bg-electric px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-snow uppercase hover:bg-neon"
          >
            Let&apos;s talk
          </a>
        </>
      )}
    </div>
  )
}

/** Vertical 01 / 02 / 03 section switcher on the left. */
function SectionRail({ active, go }: { active: string; go: (id: string) => void }) {
  return (
    <div className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-line bg-void/40 p-1.5 backdrop-blur-md lg:flex" role="navigation" aria-label="Sections">
      {railItems.map((n, i) => (
        <button
          key={n.id}
          type="button"
          onClick={() => go(n.id)}
          aria-label={n.label}
          aria-current={active === n.id ? 'true' : undefined}
          className={`group relative flex h-8 w-8 items-center justify-center rounded-full font-mono text-[10px] transition-colors ${active === n.id ? 'bg-electric text-snow' : 'text-mute hover:text-snow'}`}
        >
          {String(i + 1).padStart(2, '0')}
          <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-full bg-abyss px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-snow uppercase opacity-0 transition-opacity group-hover:opacity-100">{n.label}</span>
        </button>
      ))}
    </div>
  )
}
