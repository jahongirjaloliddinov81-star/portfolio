import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { navItems, site } from '../data/site'
import { scrollToId, lockScroll } from '../lib/scroll'

export function Nav() {
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 40)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    navItems.forEach((n) => {
      const el = document.getElementById(n.id)
      if (el) io.observe(el)
    })
    return () => {
      removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  useEffect(() => {
    lockScroll(open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    lockScroll(false)
    requestAnimationFrame(() => scrollToId(id))
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background,backdrop-filter,border-color] duration-500 ${
        scrolled ? 'border-b border-line bg-void/70 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:h-20 sm:px-10" aria-label="Main">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault()
            go('home')
          }}
          className="group flex items-center gap-3 font-display text-[15px] font-semibold tracking-[0.12em]"
          data-cursor="home"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 rounded-full bg-neon blur-[3px]" />
            <span className="relative h-2 w-2 rounded-full bg-ice" />
          </span>
          <span className="glitch" data-text={site.brand}>
            {site.brand}
          </span>
        </a>

        <div className="hidden items-center gap-8 md:flex">
          <ul className="flex items-center gap-1">
            {navItems.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    go(n.id)
                  }}
                  aria-current={active === n.id ? 'true' : undefined}
                  className={`relative px-3 py-2 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors duration-300 ${
                    active === n.id ? 'text-snow' : 'text-mute hover:text-snow'
                  }`}
                >
                  {n.label}
                  <span
                    className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-neon transition-transform duration-500 ease-[var(--ease-cine)] ${
                      active === n.id ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>
          {site.availability.show && <Availability />}
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 top-16 z-40 flex flex-col justify-between bg-void/95 px-6 pb-10 pt-8 backdrop-blur-xl transition-[opacity,visibility] duration-500 md:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
        aria-hidden={!open}
      >
        <ul className="flex flex-col gap-2">
          {navItems.map((n, i) => (
            <li key={n.id} className={`transition-all duration-700 ease-[var(--ease-cine)] ${open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`} style={{ transitionDelay: open ? `${80 + i * 60}ms` : '0ms' }}>
              <a
                href={`#${n.id}`}
                tabIndex={open ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault()
                  go(n.id)
                }}
                className="flex items-baseline gap-4 border-b border-line py-4"
              >
                <span className="section-index">0{i + 1}</span>
                <span className={`display text-5xl ${active === n.id ? 'text-ice' : 'text-snow'}`}>{n.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between">
          <span className="label">{site.brand}</span>
          {site.availability.show && <Availability />}
        </div>
      </div>
    </header>
  )
}

function Availability() {
  return (
    <span className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-mute uppercase">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 [animation:pulse-dot_2s_ease-in-out_infinite]" />
      {site.availability.label}
    </span>
  )
}
