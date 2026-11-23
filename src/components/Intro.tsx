import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'

/**
 * Opening screen: a terminal caret wipes across and writes the name,
 * a few log lines print underneath, then the black panel lifts away.
 * Click or press any key to skip.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const name = useRef<HTMLDivElement>(null)
  const caret = useRef<HTMLSpanElement>(null)
  const [log, setLog] = useState(0)
  const done = useRef(false)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const finish = () => {
      if (done.current) return
      done.current = true
      onDone()
    }
    const reduced = prefersReducedMotion()
    if (reduced) {
      const id = setTimeout(() => gsap.to(el, { opacity: 0, duration: 0.3, onComplete: finish }), 500)
      return () => clearTimeout(id)
    }

    let tl: gsap.core.Timeline | null = null
    const start = () => {
      const n = name.current!
      const c = caret.current!
      tl = gsap.timeline()
      tl.set(n, { clipPath: 'inset(0 100% 0 0)' })
        .to(n, { clipPath: 'inset(0 0% 0 0)', duration: 1.05, ease: 'power3.inOut' }, 0.15)
        .fromTo(c, { left: '0%' }, { left: '100%', duration: 1.05, ease: 'power3.inOut' }, 0.15)
        .call(() => setLog(1), [], 0.7)
        .call(() => setLog(2), [], 1.05)
        .call(() => setLog(3), [], 1.45)
        .to(c, { opacity: 0, duration: 0.15 }, 1.9)
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, 2.05)
        .call(finish, [], 2.6)
    }
    // Wait for the fonts so the wipe reveals the real letterforms
    const fontsReady = document.fonts?.ready ?? Promise.resolve()
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(start)

    const skip = () => {
      if (done.current) return
      tl?.kill()
      gsap.to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.6, ease: 'expo.inOut', onComplete: finish })
    }
    el.addEventListener('pointerdown', skip)
    addEventListener('keydown', skip)
    return () => {
      tl?.kill()
      el.removeEventListener('pointerdown', skip)
      removeEventListener('keydown', skip)
    }
  }, [onDone])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[400] flex flex-col items-center justify-center bg-void px-5"
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      role="status"
      aria-label="Loading"
    >
      <div className="relative">
        <div ref={name} className="serif-caps text-center text-[clamp(64px,15vw,220px)] leading-[0.82] text-accent">
          Jahongir
          <span className="mt-3 block text-[0.36em] tracking-[0.06em] text-snow">Jaloliddinov</span>
        </div>
        <span ref={caret} className="absolute top-0 bottom-0 w-[0.6vw] min-w-[4px] bg-snow" aria-hidden="true" />
      </div>
      <ul className="mt-10 h-14 font-mono text-[11px] leading-[1.6] text-mute">
        {t.intro.slice(0, log).map((line, i) => (
          <li key={line} className="fade-up">
            <span className="text-accent">&gt;</span> {line} {i < 2 ? <span className="text-snow">ok</span> : <span className="inline-block h-[1em] w-[0.6em] translate-y-[2px] bg-snow [animation:caret_1s_steps(1)_infinite]" />}
          </li>
        ))}
      </ul>
    </div>
  )
}
