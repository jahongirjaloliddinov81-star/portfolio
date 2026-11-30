import { useEffect, useSyncExternalStore } from 'react'
import { X } from 'lucide-react'
import { site } from '../data/site'
import { Boy } from './Boy'
import { useI18n } from '../lib/i18n'
import { sfx } from '../lib/sound'

/** Open state of the contact cards, shared by the menu, the router and the cards. */
let open = false
const subs = new Set<() => void>()
export function setContactOpen(v: boolean) {
  if (open === v) return
  open = v
  if (v) sfx('whoosh')
  subs.forEach((s) => s())
}
const subscribe = (l: () => void) => {
  subs.add(l)
  return () => subs.delete(l)
}
export const useContactOpen = () => useSyncExternalStore(subscribe, () => open)

/**
 * Contact is not a page: two cards slide up over whatever you are looking at.
 * A dark "come say hi" card with every way to reach me, and a light credits card behind it.
 */
export function ContactCards() {
  const { t } = useI18n()
  const c = t.cards
  const isOpen = useContactOpen()

  useEffect(() => {
    if (!isOpen) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setContactOpen(false)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [isOpen])

  const social = [
    { label: 'LinkedIn', href: site.contact.linkedin },
    { label: 'Telegram', href: site.contact.telegram },
  ].filter((l) => l.href)

  const ease = 'cubic-bezier(.2,1,.3,1)'
  const narrow = typeof innerWidth !== 'undefined' && innerWidth < 640
  return (
    <div className={`fixed inset-0 z-[170] overflow-hidden ${isOpen ? '' : 'pointer-events-none'}`} aria-hidden={!isOpen}>
      <button type="button" tabIndex={-1} aria-label={c.close} onClick={() => setContactOpen(false)} className={`absolute inset-0 cursor-default bg-black transition-opacity duration-500 ${isOpen ? 'opacity-10' : 'opacity-0'}`} />

      {/* Credits card (behind) */}
      <div
        className="absolute left-1/2 top-1/2 w-[min(88vw,26vw,400px)] min-w-[290px] bg-[#d9d6cf] p-6 text-[#111] shadow-[0_30px_80px_rgb(0_0_0/0.5)] sm:p-7"
        style={{
          transform: isOpen ? (narrow ? 'translate(-54%, 18%) rotate(-4deg)' : 'translate(-78%, 4%) rotate(-4deg)') : 'translate(-78%, 140vh) rotate(-14deg)',
          transition: `transform 900ms ${ease} ${isOpen ? 120 : 0}ms`,
        }}
      >
        <p className="serif-caps text-[30px] leading-none">{t.credits.title}</p>
        <dl className="micro mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
          {t.credits.rows.slice(0, 4).map(([k, v]) => (
            <div key={k}>
              <dt className="text-black/50">{k}</dt>
              <dd className="mt-1 text-black">{v}</dd>
            </div>
          ))}
        </dl>
        {/* he sits on the top edge of the card */}
        <div className="pointer-events-none absolute bottom-[calc(100%-4px)] left-3">
          <Boy pose="sit" height={150} />
        </div>
      </div>

      {/* Come say hi (front) */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={c.hi}
        className="absolute left-1/2 top-1/2 w-[min(90vw,26vw,420px)] min-w-[300px] bg-[#0b0b0b] p-6 text-snow shadow-[0_30px_90px_rgb(0_0_0/0.7)] ring-1 ring-white/10 sm:p-8"
        style={{
          transform: isOpen ? (narrow ? 'translate(-50%, -88%) rotate(-2deg)' : 'translate(-38%, -72%) rotate(-2deg)') : 'translate(-38%, 120vh) rotate(8deg)',
          transition: `transform 900ms ${ease}`,
        }}
      >
        <p className="serif-caps text-[clamp(30px,2.6vw,40px)] leading-none">{c.hi}</p>
        <div className="micro mt-7 grid grid-cols-2 gap-x-6 gap-y-6">
          <div>
            <p className="text-snow/55">{c.line}</p>
            {site.contact.email ? (
              <a href={`mailto:${site.contact.email}`} tabIndex={isOpen ? 0 : -1} className="mt-1 block text-snow hover:text-accent">
                {site.contact.email}
              </a>
            ) : (
              <p className="mt-1 text-snow/70">{c.soon}</p>
            )}
          </div>
          <div>
            <p className="text-snow/55">{c.code}</p>
            <a href={site.contact.github} target="_blank" rel="noopener noreferrer" tabIndex={isOpen ? 0 : -1} className="mt-1 block text-snow hover:text-accent">
              GitHub
            </a>
          </div>
          <div>
            <p className="text-snow/55">{c.social}</p>
            {social.length ? (
              social.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" tabIndex={isOpen ? 0 : -1} className="mt-1 block text-snow hover:text-accent">
                  {l.label}
                </a>
              ))
            ) : (
              <p className="mt-1 text-snow/70">{c.soon}</p>
            )}
          </div>
          <div>
            <p className="text-snow/55">{c.where}</p>
            <p className="mt-1 text-snow">{c.whereV}</p>
          </div>
        </div>
        <div className="micro mt-8 flex justify-end">
          <button type="button" onClick={() => setContactOpen(false)} tabIndex={isOpen ? 0 : -1} className="flex items-center gap-1.5 text-snow hover:text-accent">
            {c.close} <X size={12} />
          </button>
        </div>
      </div>
    </div>
  )
}
