import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy, Loader2 } from 'lucide-react'
import { site } from '../data/site'
import { scrollToId } from '../lib/scroll'
import { useI18n } from '../lib/i18n'

type Status = 'idle' | 'sending' | 'success' | 'error'

export function Contact() {
  const { t, lang } = useI18n()
  const c = t.contact
  const [copied, setCopied] = useState(false)

  const links = [
    { key: 'github', label: 'GitHub', href: site.contact.github, value: site.contact.github.replace('https://github.com/', '@') },
    { key: 'telegram', label: 'Telegram', href: site.contact.telegram, value: site.contact.telegram.replace(/^https?:\/\/t\.me\//, '@') },
    { key: 'linkedin', label: 'LinkedIn', href: site.contact.linkedin, value: site.contact.linkedin.replace(/^https?:\/\/(www\.)?/, '') },
  ].filter((l) => l.href)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      location.href = `mailto:${site.contact.email}`
    }
  }

  return (
    <section id="contact" aria-label={c.label} className="with-rail relative flex min-h-[100svh] flex-col pr-5 pt-24 lg:pr-10 lg:pt-32">
      <div className="micro mb-10 flex items-center gap-3 text-snow/45">
        <span className="font-mono text-[10px] text-accent">06</span>
        <span>({c.label})</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid flex-1 gap-16 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h2 key={lang} className="fade-up font-display text-[clamp(56px,9vw,150px)] leading-[0.9] tracking-[-0.02em]">
            {c.title}
          </h2>
          <p className="mt-8 max-w-md text-[16px] leading-relaxed text-snow/65">{c.sub}</p>

          {site.contact.email && (
            <button type="button" onClick={copyEmail} className="group mt-10 flex items-center gap-3 text-[clamp(20px,2vw,28px)] text-snow underline decoration-line underline-offset-8 hover:decoration-accent">
              {site.contact.email}
              <span className="micro flex items-center gap-1 text-snow/45">
                {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
              </span>
            </button>
          )}

          <ul className="mt-12 max-w-lg">
            {links.map((l) => (
              <li key={l.key}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="group flex items-center justify-between border-t border-line py-4 last:border-b"
                >
                  <span className="micro text-snow/45">{l.label}</span>
                  <span className="flex items-center gap-2 text-[17px] text-snow transition-colors group-hover:text-accent">
                    {l.value} <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ContactForm />
      </div>

      <footer className="micro mt-24 grid gap-6 border-t border-line py-6 text-snow/45 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-snow">{site.name}</p>
          <p>© {new Date().getFullYear()}</p>
        </div>
        <p>{c.credits}</p>
        <p>{c.fonts}</p>
        <button type="button" onClick={() => scrollToId('work')} className="text-left text-snow hover:text-accent lg:text-right">
          ↑ {t.backTop}
        </button>
      </footer>
    </section>
  )
}

function ContactForm() {
  const { t } = useI18n()
  const c = t.contact
  const endpoint = site.contactEndpoint
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!endpoint) return
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (data.company) return // honeypot: silently ignore bots
    const errs: Record<string, string> = {}
    if (!data.name?.trim()) errs.name = c.errName
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email ?? '')) errs.email = c.errEmail
    if ((data.message ?? '').trim().length < 10) errs.message = c.errMessage
    setErrors(errs)
    if (Object.keys(errs).length) return
    setStatus('sending')
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: data.name.trim(), email: data.email.trim(), message: data.message.trim() }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setStatus('success')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  const disabled = !endpoint || status === 'sending'

  return (
    <form onSubmit={submit} noValidate className="self-start border border-line bg-abyss p-6 sm:p-8" aria-label={c.label}>
      <div className="mb-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
        <span className="text-snow/45">$ send --message</span>
        <span className={`flex items-center gap-2 ${endpoint ? 'text-emerald-300' : 'text-amber-300'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${endpoint ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          {endpoint ? 'online' : 'offline'}
        </span>
      </div>

      {status === 'success' ? (
        <p role="status" className="py-16 font-display text-3xl">
          {c.sent}
        </p>
      ) : (
        <fieldset disabled={disabled} className="grid gap-5">
          <Field name="name" label={c.name} autoComplete="name" error={errors.name} />
          <Field name="email" label={c.email} type="email" autoComplete="email" error={errors.email} />
          <Field name="message" label={c.message} textarea error={errors.message} />
          <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          {!endpoint && <p className="text-[13px] leading-snug text-amber-200/90">{c.offline}</p>}
          {status === 'error' && (
            <p role="alert" className="text-[13px] text-red-300">
              {c.failed}
            </p>
          )}
          <button
            type="submit"
            className="micro mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-snow px-6 py-3.5 text-void transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:bg-snow/15 disabled:text-snow/40"
          >
            {status === 'sending' && <Loader2 size={14} className="animate-spin" />}
            {status === 'sending' ? c.sending : c.send}
          </button>
        </fieldset>
      )}
    </form>
  )
}

function Field({ name, label, type = 'text', textarea, error, autoComplete }: { name: string; label: string; type?: string; textarea?: boolean; error?: string; autoComplete?: string }) {
  const id = `f-${name}`
  const cls = `w-full rounded-none border-0 border-b bg-transparent px-0 pb-3 pt-6 text-snow outline-none transition-colors focus:border-snow ${error ? 'border-red-400' : 'border-line'}`
  return (
    <div className="relative">
      {textarea ? (
        <textarea id={id} name={name} rows={4} className={`${cls} resize-none`} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} />
      ) : (
        <input id={id} name={name} type={type} autoComplete={autoComplete} className={cls} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} />
      )}
      <label htmlFor={id} className="micro pointer-events-none absolute left-0 top-0 text-snow/45">
        {label}
      </label>
      {error && (
        <p id={`${id}-e`} className="mt-2 text-[12px] text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}
