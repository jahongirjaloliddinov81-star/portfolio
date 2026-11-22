import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Loader2, Mic, MicOff, Send, Volume2, VolumeX, X } from 'lucide-react'

/**
 * Voice assistant that lives in the hero's glowing core.
 * Answers come from /api/ask (Claude, limited to facts about Jahongir) and are spoken with the browser's own voice.
 */

type Lang = 'en' | 'uz' | 'ru'
type Turn = { role: 'user' | 'assistant'; content: string }
type Status = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error'

const LOCALES: Record<Lang, string> = { en: 'en-US', uz: 'uz-UZ', ru: 'ru-RU' }
const GREETING: Record<Lang, string> = {
  en: "Hi! I'm Jahongir's AI assistant. Ask me anything about his work, his projects, or how to reach him.",
  uz: "Salom! Men Jahongirning sun'iy intellekt yordamchisiman. Uning ishlari, loyihalari yoki u bilan bog'lanish haqida so'rang.",
  ru: 'Привет! Я ИИ-помощник Джахонгира. Спросите меня о его работе, проектах или как с ним связаться.',
}
const PLACEHOLDER: Record<Lang, string> = { en: 'Ask about Jahongir…', uz: "Jahongir haqida so'rang…", ru: 'Спросите о Джахонгире…' }

/** Tell the 3D core whether the assistant is talking, so it can pulse. */
const signal = (on: boolean) => dispatchEvent(new CustomEvent('ai-voice', { detail: on }))

// Minimal typing for the Web Speech API (not in lib.dom everywhere)
interface Recognition {
  lang: string
  interimResults: boolean
  continuous: boolean
  start(): void
  stop(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
}
const RecognitionCtor = (): (new () => Recognition) | null => {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function Assistant({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [lang, setLang] = useState<Lang>(() => {
    const l = navigator.language.slice(0, 2)
    return l === 'uz' || l === 'ru' ? l : 'en'
  })
  const [status, setStatus] = useState<Status>('idle')
  const [turns, setTurns] = useState<Turn[]>([])
  const [text, setText] = useState('')
  const [muted, setMuted] = useState(false)
  const [note, setNote] = useState('')
  const rec = useRef<Recognition | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const greeted = useRef(false)
  const canListen = typeof window !== 'undefined' && !!RecognitionCtor()
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

  const speak = (words: string) => {
    if (!canSpeak || muted) {
      setStatus('idle')
      return
    }
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(words)
    u.lang = LOCALES[lang]
    const voice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang))
    if (voice) u.voice = voice
    u.rate = 1.02
    u.onstart = () => {
      setStatus('speaking')
      signal(true)
    }
    const done = () => {
      setStatus('idle')
      signal(false)
    }
    u.onend = done
    u.onerror = done
    speechSynthesis.speak(u)
  }

  const stopAll = () => {
    if (canSpeak) speechSynthesis.cancel()
    rec.current?.stop()
    signal(false)
    setStatus('idle')
  }

  // Greet out loud when first opened
  useEffect(() => {
    if (!open) {
      stopAll()
      return
    }
    if (!greeted.current) {
      greeted.current = true
      setTurns([{ role: 'assistant', content: GREETING[lang] }])
      speak(GREETING[lang])
    }
    setTimeout(() => input.current?.focus({ preventScroll: true }), 300)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => () => stopAll(), []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [turns, status])

  const ask = async (q: string) => {
    const question = q.trim()
    if (!question || status === 'thinking') return
    stopAll()
    setNote('')
    const history = turns.slice(1) // skip the canned greeting
    setTurns((t) => [...t, { role: 'user', content: question }])
    setText('')
    setStatus('thinking')
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history }),
      })
      const data = (await res.json().catch(() => ({}))) as { answer?: string; error?: string }
      if (!res.ok || !data.answer) {
        const msg =
          data.error === 'not_configured'
            ? "My AI brain isn't switched on yet. Please check back soon, or use the contact links below."
            : data.error === 'rate_limited' || data.error === 'busy'
              ? 'Lots of questions right now. Please try again in a minute.'
              : 'Something went wrong on my side. Please try again.'
        setTurns((t) => [...t, { role: 'assistant', content: msg }])
        setStatus('error')
        speak(msg)
        return
      }
      setTurns((t) => [...t, { role: 'assistant', content: data.answer! }])
      speak(data.answer)
    } catch {
      const msg = "I couldn't reach the server. Check your connection and try again."
      setTurns((t) => [...t, { role: 'assistant', content: msg }])
      setStatus('error')
    }
  }

  const listen = () => {
    const Ctor = RecognitionCtor()
    if (!Ctor) return
    if (status === 'listening') {
      rec.current?.stop()
      return
    }
    stopAll()
    const r = new Ctor()
    r.lang = LOCALES[lang]
    r.interimResults = true
    r.continuous = false
    let final = ''
    r.onresult = (e) => {
      let interim = ''
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) final += res[0].transcript
        else interim += res[0].transcript
      }
      setText(final || interim)
    }
    r.onerror = () => {
      setNote('Microphone unavailable. You can type your question instead.')
      setStatus('idle')
    }
    r.onend = () => {
      setStatus((s) => (s === 'listening' ? 'idle' : s))
      if (final.trim()) ask(final)
    }
    rec.current = r
    setStatus('listening')
    r.start()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    ask(text)
  }

  const statusText: Record<Status, string> = {
    idle: 'Ready',
    listening: 'Listening…',
    thinking: 'Thinking…',
    speaking: 'Speaking…',
    error: 'Ready',
  }

  return (
    <div
      role="dialog"
      aria-label="AI assistant"
      aria-hidden={!open}
      className={`glass absolute bottom-24 right-4 z-30 flex max-h-[min(70svh,560px)] w-[min(92vw,400px)] flex-col overflow-hidden rounded-2xl shadow-[0_30px_80px_rgb(0_0_0/0.6),0_0_60px_rgb(37_99_255/0.25)] transition-[opacity,transform,visibility] duration-500 ease-[var(--ease-cine)] sm:right-10 ${
        open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-6 opacity-0'
      }`}
      data-lenis-prevent
    >
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="relative flex h-3 w-3" aria-hidden="true">
          <span className={`absolute inset-0 rounded-full bg-neon ${status === 'speaking' || status === 'listening' ? 'animate-ping' : ''}`} />
          <span className="relative h-3 w-3 rounded-full bg-ice" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-medium text-snow">Jahongir&apos;s AI</p>
          <p className="font-mono text-[10px] tracking-[0.18em] text-mute uppercase" aria-live="polite">
            {statusText[status]}
          </p>
        </div>
        <div className="flex rounded-full border border-line p-0.5" role="group" aria-label="Language">
          {(['en', 'uz', 'ru'] as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
              className={`rounded-full px-2 py-1 font-mono text-[10px] uppercase ${lang === l ? 'bg-snow text-void' : 'text-mute hover:text-snow'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setMuted((m) => !m)} className="flex h-8 w-8 items-center justify-center rounded-full text-mute hover:text-snow" aria-label={muted ? 'Turn voice on' : 'Mute voice'} aria-pressed={muted}>
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
        <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full text-mute hover:text-snow" aria-label="Close assistant">
          <X size={16} />
        </button>
      </div>

      <div ref={log} className="flex min-h-[120px] flex-1 flex-col gap-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {turns.map((t, i) => (
          <p
            key={i}
            className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[14px] leading-snug ${
              t.role === 'user' ? 'self-end rounded-br-md bg-electric text-snow' : 'self-start rounded-bl-md bg-white/5 text-snow/90'
            }`}
          >
            {t.content}
          </p>
        ))}
        {status === 'thinking' && (
          <p className="flex items-center gap-2 self-start text-[13px] text-mute">
            <Loader2 size={14} className="animate-spin" /> Thinking…
          </p>
        )}
      </div>

      {note && <p className="px-4 pb-2 text-[12px] text-amber-200/90">{note}</p>}

      <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
        {canListen && (
          <button
            type="button"
            onClick={listen}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${status === 'listening' ? 'bg-red-500 text-snow' : 'bg-white/5 text-ice hover:bg-white/10'}`}
            aria-label={status === 'listening' ? 'Stop listening' : 'Ask with your voice'}
            aria-pressed={status === 'listening'}
          >
            {status === 'listening' ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
        )}
        <input
          ref={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
          placeholder={PLACEHOLDER[lang]}
          aria-label="Your question"
          className="min-w-0 flex-1 rounded-full border border-line bg-void px-4 py-2.5 text-[14px] text-snow outline-none placeholder:text-mute focus:border-ice/60"
        />
        <button type="submit" disabled={!text.trim() || status === 'thinking'} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-snow text-void hover:bg-ice disabled:opacity-40" aria-label="Send">
          <Send size={15} />
        </button>
      </form>
    </div>
  )
}
