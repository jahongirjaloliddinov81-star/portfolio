/**
 * Optional interface sounds, synthesised with Web Audio (no files to download).
 * Off by default; the visitor turns them on with the Sound switch, and the choice is remembered.
 */
type Kind = 'tick' | 'click' | 'whoosh'

let ctx: AudioContext | null = null
let enabled = false
const listeners = new Set<() => void>()

try {
  enabled = localStorage.getItem('jj-sound') === 'on'
} catch {
  /* storage blocked */
}

export const isSoundOn = () => enabled
export function onSoundChange(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function setSound(on: boolean) {
  enabled = on
  try {
    localStorage.setItem('jj-sound', on ? 'on' : 'off')
  } catch {
    /* storage blocked */
  }
  if (on) sfx('click')
  listeners.forEach((l) => l())
}

let lastTick = 0
export function sfx(kind: Kind) {
  if (!enabled || typeof window === 'undefined') return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const now = ctx.currentTime
    const out = ctx.createGain()
    out.connect(ctx.destination)
    if (kind === 'tick') {
      if (performance.now() - lastTick < 40) return
      lastTick = performance.now()
      const o = ctx.createOscillator()
      o.type = 'square'
      o.frequency.setValueAtTime(1800, now)
      out.gain.setValueAtTime(0.018, now)
      out.gain.exponentialRampToValueAtTime(0.0001, now + 0.03)
      o.connect(out)
      o.start(now)
      o.stop(now + 0.035)
    } else if (kind === 'click') {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.setValueAtTime(520, now)
      o.frequency.exponentialRampToValueAtTime(180, now + 0.09)
      out.gain.setValueAtTime(0.08, now)
      out.gain.exponentialRampToValueAtTime(0.0001, now + 0.1)
      o.connect(out)
      o.start(now)
      o.stop(now + 0.11)
    } else {
      // filtered noise sweep
      const len = Math.floor(ctx.sampleRate * 0.6)
      const buf = ctx.createBuffer(1, len, ctx.sampleRate)
      const d = buf.getChannelData(0)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
      const src = ctx.createBufferSource()
      src.buffer = buf
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.Q.value = 1.2
      f.frequency.setValueAtTime(300, now)
      f.frequency.exponentialRampToValueAtTime(2400, now + 0.5)
      out.gain.setValueAtTime(0.0001, now)
      out.gain.exponentialRampToValueAtTime(0.07, now + 0.15)
      out.gain.exponentialRampToValueAtTime(0.0001, now + 0.6)
      src.connect(f)
      f.connect(out)
      src.start(now)
    }
  } catch {
    /* audio unavailable */
  }
}
