import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/env'
import { useI18n } from '../lib/i18n'
import { sfx } from '../lib/sound'

/** The word the intro builds. */
export const INTRO_WORD = 'zrVrix'

/**
 * Opening scene: a coding one. Behind everything, walls of source code drift upward in columns
 * at different speeds, with a line here and there lighting up as if someone were editing it.
 * In front, a terminal types a build: the command, the compiler output, a progress bar filling,
 * "built", then the launch command. The terminal folds away and the word scrambles into place,
 * character by character, out of random code glyphs. The word holds, and the site drops over it
 * from the top. Click, tap or press a key to skip.
 */

// what scrolls in the background: plausible code from a project like this one
const CODE = `import { useEffect, useRef, useState } from 'react'
import { createClient } from './lib/api'
export async function getProjects(lang: Lang) {
  const res = await fetch(\`/api/projects?lang=\${lang}\`)
  if (!res.ok) throw new Error('failed to load')
  return (await res.json()) as Project[]
}
const bot = new Telegraf(process.env.BOT_TOKEN!)
bot.command('order', async (ctx) => {
  const cart = await db.carts.find(ctx.from.id)
  await ctx.reply(formatOrder(cart), { parse_mode: 'HTML' })
})
create policy "own rows" on orders
  for select using (auth.uid() = user_id);
function Ribbon({ items }: { items: Shot[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const tl = gsap.timeline({ scrollTrigger: { pin: true } })
    items.forEach((_, i) => tl.to(cards[i], { z: -i * 120 }))
  }, [items])
  return <div ref={ref} className="ribbon" />
}
export default defineConfig({ plugins: [react(), tailwind()] })
const t = useI18n().t
type Lang = 'en' | 'uz' | 'ru'
for (const shot of project.shots) preload(shot.src)
app.post('/api/ask', rateLimit(), async (req, res) => {
  const answer = await claude.messages.create({ model, messages })
  res.json({ text: answer.content[0].text })
})
SELECT id, title, price FROM cakes WHERE in_stock ORDER BY created_at DESC;
git commit -m "ship it"
@keyframes rise { from { transform: translateY(110%) } }
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true })
requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf) })
if (prefersReducedMotion()) return skip()
export const site = { name: 'Jahongir', city: 'Tashkent' }
await supabase.from('orders').insert({ user_id, items, total })
const total = items.reduce((s, i) => s + i.price * i.qty, 0)
<Route path="/work/:id" element={<CaseStudy />} />
npm run build && vercel deploy --prod`.split('\n')

const KEYWORDS = /\b(import|from|export|const|let|async|await|function|return|if|for|of|new|type|default|throw|select|create|policy|on|using|SELECT|FROM|WHERE|ORDER|BY|DESC)\b/g

export function Intro({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { t } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const term = useRef<HTMLDivElement>(null)
  const termText = useRef<HTMLPreElement>(null)
  const word = useRef<HTMLParagraphElement>(null)
  const done = useRef(false)

  useEffect(() => {
    const el = root.current
    const cv = canvas.current
    const box = term.current
    const pre = termText.current
    const wd = word.current
    if (!el || !cv || !box || !pre || !wd) return
    const ctx = cv.getContext('2d')
    const finish = () => {
      if (done.current) return
      done.current = true
      onDone()
    }
    // the site comes down from the top like a curtain over the word
    const leave = (ms = 700) => {
      onReveal()
      el.style.transition = `clip-path ${ms}ms cubic-bezier(0.7,0,0.2,1)`
      el.style.clipPath = 'inset(100% 0 0 0)'
      setTimeout(finish, ms)
    }
    if (prefersReducedMotion() || !ctx) {
      box.style.opacity = '0'
      wd.textContent = INTRO_WORD
      wd.style.opacity = '1'
      const id = setTimeout(() => leave(400), 900)
      return () => clearTimeout(id)
    }

    // ---------------------------------------------------------------- code background
    let W = innerWidth
    let H = innerHeight
    const dpr = Math.min(2, devicePixelRatio || 1)
    const fit = () => {
      W = innerWidth
      H = innerHeight
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
    }
    fit()
    addEventListener('resize', fit)
    const FS = W < 640 ? 10 : 12.5 // font size
    const LH = FS * 1.65
    const colW = W < 640 ? 300 : 430
    const cols = Math.ceil(W / colW) + 1
    const columns = Array.from({ length: cols }, (_, i) => ({
      x: i * colW + 18 - (i % 2) * 40,
      start: (i * 7) % CODE.length,
      speed: 14 + ((i * 37) % 5) * 7, // px per second, each column at its own pace
    }))
    // an editing "cursor" that lights one line at a time, hopping around
    let hot = { col: 0, line: 6, until: 0 }
    const drawBg = (s: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.font = `${FS}px "JetBrains Mono", ui-monospace, monospace`
      ctx.textBaseline = 'top'
      if (s > hot.until) hot = { col: Math.floor(Math.random() * cols), line: 3 + Math.floor(Math.random() * Math.max(4, H / LH - 6)), until: s + 0.35 + Math.random() * 0.4 }
      const fadeIn = Math.min(1, s / 0.6)
      columns.forEach((c, ci) => {
        const off = (s * c.speed) % LH
        const first = Math.floor((s * c.speed) / LH)
        const rows = Math.ceil(H / LH) + 2
        for (let r = 0; r < rows; r++) {
          const n = (c.start + first + r) % CODE.length
          const line = CODE[n]
          const y = r * LH - off
          const isHot = ci === hot.col && r === hot.line
          // top and bottom of the screen fade out
          const edge = Math.min(1, y / (H * 0.18), (H - y) / (H * 0.18))
          const a = Math.max(0, edge) * fadeIn
          if (a <= 0) continue
          // line numbers
          ctx.fillStyle = `rgba(242,239,232,${0.07 * a})`
          ctx.fillText(String(((c.start + first + r) % 900) + 1).padStart(3, ' '), c.x, y)
          const tx = c.x + FS * 2.8
          if (isHot) {
            ctx.fillStyle = `rgba(255,77,46,${0.1 * a})`
            ctx.fillRect(tx - 6, y - 3, Math.min(colW - 60, ctx.measureText(line).width + 12), LH - 2)
          }
          // plain text, then the keywords over it in the accent colour
          ctx.fillStyle = `rgba(242,239,232,${(isHot ? 0.55 : 0.16) * a})`
          ctx.fillText(line, tx, y)
          ctx.fillStyle = `rgba(255,77,46,${(isHot ? 0.9 : 0.32) * a})`
          for (const m of line.matchAll(KEYWORDS)) {
            const before = ctx.measureText(line.slice(0, m.index)).width
            ctx.fillText(m[0], tx + before, y)
          }
        }
      })
    }

    // ---------------------------------------------------------------- terminal script
    // 'type' is typed out over `dur`, 'out' appears at once, 'bar' fills a progress bar over `dur`
    const PROMPT = '~/zrVrix $ '
    type Step = { at: number; kind: 'type' | 'out' | 'bar'; text: string; dur?: number }
    const script: Step[] = [
      { at: 0.35, kind: 'type', text: 'npm run build', dur: 0.5 },
      { at: 1.0, kind: 'out', text: 'vite v6.0 building for production...' },
      { at: 1.18, kind: 'out', text: '✓ 214 modules transformed.' },
      { at: 1.32, kind: 'bar', text: 'bundling', dur: 0.7 },
      { at: 2.1, kind: 'out', text: '✓ built in 1.24s' },
      { at: 2.3, kind: 'type', text: './launch --portfolio', dur: 0.45 },
      { at: 2.9, kind: 'out', text: '→ booting experience…' },
    ]
    const T_FOLD = 3.25 // the terminal folds away
    const T_WORD = 3.35 // the word starts to resolve
    const RESOLVE = 0.85 // seconds to lock every character
    const T_END = T_WORD + RESOLVE + 1.25 // the word holds, then the site drops in

    const renderTerm = (s: number) => {
      const lines: string[] = []
      for (const st of script) {
        if (s < st.at) break
        const k = st.dur ? Math.min(1, (s - st.at) / st.dur) : 1
        if (st.kind === 'type') lines.push(PROMPT + st.text.slice(0, Math.round(st.text.length * k)))
        else if (st.kind === 'out') lines.push(st.text)
        else {
          const n = 22
          const f = Math.round(n * k)
          lines.push(`${st.text} [${'█'.repeat(f)}${'░'.repeat(n - f)}] ${String(Math.round(k * 100)).padStart(3)}%`)
        }
      }
      if (lines.length === 0) lines.push(PROMPT)
      // blinking caret on the last line
      lines[lines.length - 1] += Math.floor(s * 2.2) % 2 === 0 ? '▍' : ' '
      pre.textContent = lines.join('\n')
    }

    // ---------------------------------------------------------------- the word
    const GLYPHS = '{}[]<>/\\=+*;:01#$%&_|~?'
    const letters = INTRO_WORD.split('')
    const renderWord = (s: number) => {
      const k = (s - T_WORD) / RESOLVE
      if (k < 0) return
      const kk = Math.min(1, k)
      const locked = Math.floor(kk * (letters.length + 0.999))
      let out = ''
      for (let i = 0; i < letters.length; i++) out += i < locked ? letters[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      wd.textContent = out
      wd.style.opacity = String(Math.min(1, k * 3))
      wd.style.filter = kk < 1 ? `blur(${((1 - kk) * 6).toFixed(1)}px)` : ''
    }

    // ---------------------------------------------------------------- loop
    let raf = 0
    let start = 0
    let ended = false
    let lastLen = -1
    let folded = false
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!start) start = now
      const s = (now - start) / 1000
      drawBg(s)
      if (s < T_FOLD) {
        renderTerm(s)
        // a soft key tick now and then as characters appear
        const len = pre.textContent?.length ?? 0
        if (len !== lastLen && Math.random() < 0.3) sfx('tick')
        lastLen = len
      } else if (!folded) {
        folded = true
        box.style.transition = 'transform 380ms cubic-bezier(0.7,0,0.3,1), opacity 380ms ease-out, filter 380ms ease-out'
        box.style.transform = 'translate(-50%, -50%) scaleY(0.02) scaleX(0.6)'
        box.style.opacity = '0'
        box.style.filter = 'blur(4px)'
      }
      renderWord(s)
      if (s >= T_END && !ended) {
        ended = true
        cancelAnimationFrame(raf)
        leave(700)
      }
    }
    const kick = window.setTimeout(() => {
      sfx('whoosh')
      raf = requestAnimationFrame(tick)
    }, 120)

    const skip = () => {
      if (ended) return
      ended = true
      cancelAnimationFrame(raf)
      leave(600)
    }
    el.addEventListener('pointerdown', skip)
    addEventListener('keydown', skip)
    return () => {
      clearTimeout(kick)
      cancelAnimationFrame(raf)
      removeEventListener('resize', fit)
      el.removeEventListener('pointerdown', skip)
      removeEventListener('keydown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone, onReveal])

  return (
    <div ref={root} className="fixed inset-0 z-[400] overflow-hidden bg-[#070707]" style={{ clipPath: 'inset(0% 0 0 0)' }} role="status" aria-label="Loading">
      {/* drifting walls of code */}
      <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
      {/* a soft vignette so the middle reads */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(7_7_7/0.92)_0%,rgb(7_7_7/0.55)_45%,transparent_80%)]" aria-hidden="true" />

      {/* the terminal */}
      <div
        ref={term}
        className="absolute left-1/2 top-1/2 w-[min(92vw,620px)] origin-center border border-white/10 bg-[#0d0d0d]/95 shadow-[0_30px_90px_rgb(0_0_0/0.7)]"
        style={{ transform: 'translate(-50%, -50%)' }}
        aria-hidden="true"
      >
        <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="ml-2 font-mono text-[10px] tracking-wide text-white/35">zsh — zrVrix</span>
        </div>
        <pre ref={termText} className="min-h-[11.5em] whitespace-pre-wrap px-4 py-3 font-mono text-[clamp(11px,1.5vw,13.5px)] leading-[1.6] text-[#e9e5dc]" />
      </div>

      {/* the word, resolving out of code glyphs */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5">
        <p ref={word} className="text-center font-[family-name:var(--font-display)] text-[min(30vh,25vw)] leading-none tracking-[-0.02em] text-accent opacity-0">
          {INTRO_WORD}
        </p>
      </div>
      <div className="grain-overlay pointer-events-none absolute inset-0" aria-hidden="true" />

      <button type="button" className="micro absolute bottom-5 right-5 z-10 text-white/40 hover:text-accent">
        {t.skipIntro} →
      </button>
    </div>
  )
}
