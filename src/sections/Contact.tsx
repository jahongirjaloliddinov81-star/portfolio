import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Loader2, Mail, Send, TriangleAlert } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '../components/BrandIcons'
import { site } from '../data/site'
import { getTier, hasWebGL, prefersReducedMotion } from '../lib/env'
import { useInView } from '../hooks/useInView'
import { Reveal } from '../components/ui'
import { StarfieldFallback } from '../components/Fallbacks'

const CityScene = lazy(() => import('../three/CityScene'))

type Status = 'idle' | 'sending' | 'success' | 'error'

export function Contact() {
  const [ref, near] = useInView<HTMLElement>('300px')
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    if (near) setMounted(true)
  }, [near])
  const [webgl] = useState(() => hasWebGL())
  const [tier] = useState(() => getTier())
  const [reduced] = useState(() => prefersReducedMotion())

  const links = [
    { key: 'email', label: 'Email', href: site.contact.email ? `mailto:${site.contact.email}` : '', value: site.contact.email, icon: Mail },
    { key: 'github', label: 'GitHub', href: site.contact.github, value: site.contact.github.replace('https://github.com/', '@'), icon: GithubIcon },
    { key: 'linkedin', label: 'LinkedIn', href: site.contact.linkedin, value: site.contact.linkedin.replace(/^https?:\/\/(www\.)?/, ''), icon: LinkedinIcon },
    { key: 'telegram', label: 'Telegram', href: site.contact.telegram, value: site.contact.telegram.replace(/^https?:\/\/t\.me\//, '@'), icon: Send },
  ].filter((l) => l.href)

  return (
    <section ref={ref} id="contact" className="relative min-h-[100svh] overflow-hidden bg-void" aria-label="Contact">
      <div className="absolute inset-0">
        {webgl && mounted ? (
          <Suspense fallback={<StarfieldFallback />}>
            <CityScene tier={tier} active={near} reduced={reduced} />
          </Suspense>
        ) : (
          <StarfieldFallback />
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-void via-void/40 to-void/90" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgb(3_4_7/0.75),transparent_65%)]" />

      <div className="relative z-10 mx-auto grid max-w-[1440px] gap-16 px-5 py-28 sm:px-10 sm:py-40 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <div className="mb-8 flex items-center gap-4">
            <span className="section-index">06</span>
            <span className="h-px w-12 bg-line" />
            <span className="label">Enter my digital world</span>
          </div>
          <Reveal as="h2" className="display text-[clamp(52px,9vw,150px)] text-snow">
            Have an idea? <span className="text-glow text-ice">Let&apos;s build it.</span>
          </Reveal>
          <p className="mt-8 max-w-md text-[17px] leading-relaxed text-mute">
            Have a project, collaboration, or interesting idea? I&apos;d love to hear about it.
          </p>
          <ul className="mt-12 grid gap-px sm:grid-cols-2">
            {links.map((l) => (
              <li key={l.key}>
                <a
                  href={l.href}
                  {...(l.key === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  className="group flex items-center justify-between gap-4 border-t border-line py-5 pr-4 transition-colors hover:border-ice/40"
                  data-cursor="open"
                >
                  <span className="flex items-center gap-4">
                    <l.icon size={18} className="text-ice" />
                    <span>
                      <span className="block font-mono text-[10px] tracking-[0.2em] text-mute uppercase">{l.label}</span>
                      <span className="block font-display text-lg text-snow">{l.value}</span>
                    </span>
                  </span>
                  <ArrowUpRight size={16} className="text-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ice" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ContactForm />
      </div>

      <footer className="relative z-10 border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-8 font-mono text-[11px] tracking-[0.18em] text-mute uppercase sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <span className="text-snow">{site.brand}</span>
          <span>Designed with curiosity. Built with code.</span>
          <span>© {new Date().getFullYear()} {site.name}</span>
        </div>
      </footer>
    </section>
  )
}

function ContactForm() {
  const endpoint = site.contactEndpoint
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!endpoint) return
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    const errs: Record<string, string> = {}
    if (!data.name?.trim()) errs.name = 'Please enter your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email ?? '')) errs.email = 'Please enter a valid email.'
    if ((data.message ?? '').trim().length < 10) errs.message = 'Please write at least 10 characters.'
    if (data.company) return // honeypot: silently ignore bots
    setErrors(errs)
    if (Object.keys(errs).length) return
    setStatus('sending')
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: data.name.trim(), email: data.email.trim(), message: data.message.trim() }),
      })
      if (!res.ok) throw new Error(`Request failed (${res.status})`)
      setStatus('success')
      form.reset()
    } catch (err) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  const disabled = !endpoint || status === 'sending'

  return (
    <form onSubmit={submit} noValidate className="glass relative rounded-md p-6 sm:p-8" aria-label="Contact form">
      <div className="mb-6 flex items-center justify-between">
        <p className="label">Transmission</p>
        <span className={`flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase ${endpoint ? 'text-emerald-300' : 'text-amber-300'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${endpoint ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          {endpoint ? 'Online' : 'Not connected'}
        </span>
      </div>

      {status === 'success' ? (
        <div className="flex min-h-[320px] flex-col items-start justify-center gap-4" role="status">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-electric">
            <Check size={20} />
          </span>
          <p className="display text-4xl text-snow">Message received.</p>
          <p className="text-mute">Thanks for reaching out. I&apos;ll reply as soon as I can.</p>
          <button type="button" onClick={() => setStatus('idle')} className="mt-4 font-mono text-[11px] tracking-[0.2em] text-ice uppercase hover:text-snow">
            Send another
          </button>
        </div>
      ) : (
        <fieldset disabled={disabled} className="grid gap-5 disabled:opacity-100">
          <Field name="name" label="Name" autoComplete="name" error={errors.name} />
          <Field name="email" label="Email" type="email" autoComplete="email" error={errors.email} />
          <Field name="message" label="Message" textarea error={errors.message} />
          {/* honeypot */}
          <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

          {!endpoint && (
            <p className="flex gap-2 text-[13px] leading-snug text-amber-200/90">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              The form isn&apos;t connected to a mail service yet, so it can&apos;t send. Please use the direct links on this page for now.
            </p>
          )}
          {status === 'error' && (
            <p role="alert" className="flex gap-2 text-[13px] text-red-300">
              <TriangleAlert size={16} className="mt-0.5 shrink-0" />
              Your message wasn&apos;t sent ({message}). Please try again or use a direct link.
            </p>
          )}

          <button
            type="submit"
            className="group mt-2 inline-flex items-center justify-center gap-3 rounded-full bg-snow px-6 py-4 font-mono text-[11px] tracking-[0.2em] text-void uppercase transition-colors hover:bg-ice disabled:cursor-not-allowed disabled:bg-mute/30 disabled:text-mute"
            disabled={disabled}
          >
            {status === 'sending' ? <Loader2 size={16} className="animate-spin" /> : <Send size={14} />}
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
        </fieldset>
      )}
    </form>
  )
}

function Field({ name, label, type = 'text', textarea, error, autoComplete }: { name: string; label: string; type?: string; textarea?: boolean; error?: string; autoComplete?: string }) {
  const id = `f-${name}`
  const cls = `peer w-full rounded-none border-0 border-b bg-transparent px-0 pb-3 pt-6 text-snow placeholder-transparent outline-none transition-colors focus:border-ice ${error ? 'border-red-400' : 'border-line'}`
  return (
    <div className="relative">
      {textarea ? (
        <textarea id={id} name={name} rows={4} placeholder={label} className={`${cls} resize-none`} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} />
      ) : (
        <input id={id} name={name} type={type} placeholder={label} autoComplete={autoComplete} className={cls} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} />
      )}
      <label htmlFor={id} className="pointer-events-none absolute left-0 top-0 font-mono text-[10px] tracking-[0.2em] text-mute uppercase">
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
