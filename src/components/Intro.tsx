import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { sfx } from '../lib/sound'

/** The name the intro shows, one word per line. */
export const INTRO_NAME = ['Jahongir', 'Jaloliddinov']

/**
 * Opening scene on plain black: the name. Each letter rises out of a mask, from tilted and
 * blurred to upright and sharp, one after another; the second line follows the first. A thin
 * red rule draws in underneath, the name holds, then the site drops over it from the top.
 * Click, tap or press a key to skip.
 */
const STAGGER = 0.045 // seconds between letters
const LINE_GAP = 0.28 // the second line starts this much after the first
const START = 0.25

export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { t } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const done = useRef(false)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    const el = root.current
    if (!el) return
    let ended = false
    const finish = () => {
      if (done.current) return
      done.current = true
      onDone()
    }
    // the site comes down from the top like a curtain over the name
    const leave = (ms = 700) => {
      if (ended) return
      ended = true
      onReveal()
      el.style.transition = `clip-path ${ms}ms cubic-bezier(0.7,0,0.2,1)`
      el.style.clipPath = 'inset(100% 0 0 0)'
      setTimeout(finish, ms)
    }
    if (reduced) {
      const id = setTimeout(() => leave(400), 1100)
      return () => clearTimeout(id)
    }
    const whoosh = setTimeout(() => sfx('whoosh'), START * 1000)
    // last letter lands, the rule draws, the name holds a beat
    const lastLetter = START + LINE_GAP + (INTRO_NAME[1].length - 1) * STAGGER + 0.9
    const id = setTimeout(() => leave(750), (lastLetter + 1.2) * 1000)
    const skip = () => leave(600)
    el.addEventListener('pointerdown', skip)
    addEventListener('keydown', skip)
    return () => {
      clearTimeout(whoosh)
      clearTimeout(id)
      el.removeEventListener('pointerdown', skip)
      removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone, onReveal])

  return (
    <div ref={root} className="fixed inset-0 z-[400] flex items-center justify-center overflow-hidden bg-black" style={{ clipPath: 'inset(0% 0 0 0)' }} role="status" aria-label={INTRO_NAME.join(' ')}>
      <div className="px-5 text-center" aria-hidden="true">
        {INTRO_NAME.map((word, li) => (
          <span key={word} className="block overflow-hidden pb-[0.06em]">
            <span className="serif-caps block whitespace-nowrap text-[min(15.5vw,22vh)] leading-[0.92] tracking-[0.005em] text-snow">
              {word.split('').map((ch, i) => (
                <span
                  key={i}
                  className={reduced ? 'inline-block' : 'intro-letter inline-block'}
                  style={{ animationDelay: `${(START + li * LINE_GAP + i * STAGGER).toFixed(3)}s` }}
                >
                  {ch}
                </span>
              ))}
            </span>
          </span>
        ))}
        {/* a thin red rule draws in under the name */}
        <span
          className={`mx-auto mt-[2.2vh] block h-[2px] w-[min(46vw,420px)] origin-left bg-accent ${reduced ? '' : 'intro-rule'}`}
          style={{ animationDelay: `${(START + LINE_GAP + (INTRO_NAME[1].length - 1) * STAGGER + 0.35).toFixed(2)}s` }}
        />
      </div>

      <button type="button" className="micro absolute bottom-5 right-5 z-10 text-white/40 hover:text-accent">
        {t.skipIntro} →
      </button>
    </div>
  )
}
