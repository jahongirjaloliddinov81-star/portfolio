import { useEffect, useRef, useState, type ReactElement } from 'react'
import { isTouch, prefersReducedMotion } from '../lib/env'
import { sfx } from '../lib/sound'
import { useI18n } from '../lib/i18n'

/**
 * Front-facing portrait of the same character as the intro.
 * Hover it (or scroll it into view on touch screens) and the cap pops off:
 * the things that live in his head fly out — laptop, code, a lock, a bug, a terminal, coffee, a paper plane, a database.
 */
const INK = '#0a0a0a'
const BONE = '#ece7dd'
const SKIN = '#e6c9a5'
const CAP = '#ff4d2e'

const s = { fill: 'none', stroke: BONE, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

const icons: { x: number; y: number; r: number; el: ReactElement }[] = [
  // laptop
  { x: -150, y: -120, r: -14, el: (<g><rect x={-30} y={-22} width={60} height={38} rx={4} {...s} fill={INK} /><path d="M-40 20 H40 L34 28 H-34 Z" {...s} fill={INK} /><path d="M-16 -8 l-8 6 l8 6 M16 -8 l8 6 l-8 6" {...s} stroke={CAP} /></g>) },
  // code brackets
  { x: -40, y: -210, r: 8, el: (<text x={-34} y={14} fill={CAP} fontFamily="JetBrains Mono, monospace" fontWeight={700} fontSize={42}>{'</>'}</text>) },
  // lock
  { x: 90, y: -190, r: 12, el: (<g><rect x={-20} y={-6} width={40} height={32} rx={5} {...s} fill={INK} /><path d="M-12 -6 V-16 a12 12 0 0 1 24 0 V-6" {...s} /><circle cx={0} cy={9} r={4} fill={CAP} /></g>) },
  // terminal
  { x: 170, y: -90, r: -8, el: (<g><rect x={-32} y={-24} width={64} height={46} rx={5} {...s} fill={INK} /><path d="M-32 -12 H32" {...s} /><path d="M-20 0 l8 6 l-8 6 M-6 13 H10" {...s} stroke={CAP} /></g>) },
  // bug
  { x: -190, y: -20, r: 18, el: (<g><ellipse cx={0} cy={4} rx={14} ry={18} {...s} fill={INK} /><path d="M0 -14 V22 M-14 0 H-24 M14 0 H24 M-13 -8 L-22 -16 M13 -8 L22 -16 M-13 14 L-22 22 M13 14 L22 22" {...s} /><circle cx={0} cy={-18} r={6} fill={CAP} /></g>) },
  // coffee
  { x: 200, y: 10, r: 10, el: (<g><path d="M-16 -10 H16 L13 20 H-13 Z" {...s} fill={INK} /><path d="M16 -4 q12 2 8 12 q-3 6 -10 5" {...s} /><path d="M-6 -18 q-4 -6 0 -10 M4 -18 q-4 -6 0 -10" {...s} stroke={CAP} /></g>) },
  // paper plane (Telegram)
  { x: 40, y: -250, r: -18, el: (<path d="M-26 0 L26 -20 L12 22 L2 6 Z M2 6 L26 -20" {...s} fill={INK} />) },
  // database
  { x: -120, y: -230, r: 6, el: (<g><ellipse cx={0} cy={-14} rx={20} ry={7} {...s} fill={INK} /><path d="M-20 -14 V14 a20 7 0 0 0 40 0 V-14" {...s} /><path d="M-20 0 a20 7 0 0 0 40 0" {...s} stroke={CAP} /></g>) },
]

export function HeadPortrait({ className = '', still = false }: { className?: string; still?: boolean }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  // a little black note follows the pointer before the head opens
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null)

  // Touch screens have no hover: open when it comes into view, close when it leaves
  useEffect(() => {
    const el = ref.current
    if (!el || still || !isTouch()) return
    const io = new IntersectionObserver(([e]) => setOpen(e.intersectionRatio > 0.6), { threshold: [0, 0.6, 1] })
    io.observe(el)
    return () => io.disconnect()
  }, [still])

  const toggle = (v: boolean) => {
    if (v && !open) sfx('click')
    setOpen(v)
  }
  const reduced = prefersReducedMotion()

  return (
    <div
      ref={ref}
      className={`relative ${className}`}
      onMouseMove={still ? undefined : (e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setTip({ x: e.clientX - r.left, y: e.clientY - r.top })
      }}
      onMouseLeave={still ? undefined : () => {
        setTip(null)
        toggle(false)
      }}
      onClick={still ? undefined : () => toggle(!open)}
    >
      {tip && !open && (
        <span
          className="cond-caps pointer-events-none absolute z-10 w-[clamp(190px,19vw,300px)] bg-[#050505] px-[clamp(12px,1.2vw,18px)] py-[clamp(10px,1.1vw,16px)] text-[clamp(18px,3.4vh,31px)] leading-[1.06] text-snow shadow-[0_18px_50px_rgb(0_0_0/0.55)] ring-1 ring-white/15"
          style={{ left: tip.x - 64, top: tip.y + 8, transform: 'translate(-100%, -78%)' }}
          aria-hidden="true"
        >
          {t.cards.head}
          {/* little pointer toward the cursor */}
          <span className="absolute -right-[9px] top-[78%] h-0 w-0 -translate-y-1/2 border-y-[8px] border-l-[9px] border-y-transparent border-l-[#050505]" />
        </span>
      )}
      <svg viewBox="-260 -300 520 560" className="h-full w-full overflow-visible" role="img" aria-label="Illustrated portrait of Jahongir">
        {/* things that fly out */}
        {icons.map((ic, i) => (
          <g
            key={i}
            style={{
              transform: open ? `translate(${ic.x}px, ${ic.y}px) rotate(${ic.r}deg) scale(1)` : 'translate(0px, -40px) rotate(0deg) scale(0.2)',
              opacity: open ? 1 : 0,
              transition: reduced ? 'none' : `transform 700ms cubic-bezier(.2,1.4,.4,1) ${open ? i * 45 : 0}ms, opacity 300ms ${open ? i * 45 : 0}ms`,
            }}
          >
            {ic.el}
          </g>
        ))}

        {/* shoulders + hoodie */}
        <path d="M-150 260 Q-140 150 -60 128 L60 128 Q140 150 150 260 Z" fill="#1d1d1d" stroke={BONE} strokeWidth={4} strokeLinejoin="round" />
        <path d="M-60 128 Q0 175 60 128" fill="none" stroke={BONE} strokeWidth={4} />
        <path d="M-18 150 L-22 200 M18 150 L22 200" stroke={BONE} strokeWidth={3} strokeLinecap="round" />
        {/* neck */}
        <rect x={-24} y={70} width={48} height={50} fill={SKIN} stroke={INK} strokeWidth={4} />
        {/* head */}
        <path d="M-82 -20 Q-86 70 -30 98 Q0 112 30 98 Q86 70 82 -20 Q80 -60 0 -62 Q-80 -60 -82 -20 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* ears */}
        <path d="M-82 0 q-22 -4 -20 22 q2 22 22 18" fill={SKIN} stroke={INK} strokeWidth={4} />
        <path d="M82 0 q22 -4 20 22 q-2 22 -22 18" fill={SKIN} stroke={INK} strokeWidth={4} />
        {/* hair at the sides */}
        <path d="M-80 -18 Q-78 -40 -62 -48 L-60 -8 Z M80 -18 Q78 -40 62 -48 L60 -8 Z" fill={INK} />
        {/* face */}
        <path d="M-50 -4 L-18 -8 M18 -8 L50 -4" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={-34} cy={14} rx={7} ry={9} fill={INK} />
        <ellipse cx={34} cy={14} rx={7} ry={9} fill={INK} />
        <circle cx={-31} cy={11} r={2.4} fill={BONE} />
        <circle cx={37} cy={11} r={2.4} fill={BONE} />
        <path d="M-4 18 Q-10 42 0 46 Q8 46 10 42" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        <path d={open ? 'M-24 66 Q0 84 24 66 Q0 74 -24 66 Z' : 'M-20 68 Q0 76 20 66'} fill={open ? INK : 'none'} stroke={INK} strokeWidth={4} strokeLinecap="round" style={{ transition: 'd 300ms' }} />
        <circle cx={-52} cy={46} r={9} fill={CAP} opacity={0.25} />
        <circle cx={52} cy={46} r={9} fill={CAP} opacity={0.25} />

        {/* the cap: flips up and away when open */}
        <g
          style={{
            transformOrigin: '90px -40px',
            transform: open ? 'translate(60px,-150px) rotate(38deg)' : 'none',
            transition: reduced ? 'none' : 'transform 650ms cubic-bezier(.2,1.3,.4,1)',
          }}
        >
          <path d="M-88 -30 Q-92 -128 0 -132 Q92 -128 88 -30 Z" fill={CAP} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-96 -32 Q0 -56 96 -32 Q100 -14 92 -10 Q0 -30 -92 -10 Q-100 -14 -96 -32 Z" fill={CAP} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M0 -132 V-44 M-44 -122 Q-30 -80 -32 -42 M44 -122 Q30 -80 32 -42" fill="none" stroke={INK} strokeWidth={3} opacity={0.45} />
          <circle cx={0} cy={-132} r={7} fill={INK} />
          <text x={-28} y={-66} fill={INK} fontFamily="Inter, sans-serif" fontWeight={800} fontSize={30}>
            JJ
          </text>
        </g>
        {/* over-ear headphones, worn properly: padded band over the cap, cups over the ears */}
        <defs>
          <linearGradient id="hp-shell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3b3b3b" />
            <stop offset="0.45" stopColor="#1a1a1a" />
            <stop offset="1" stopColor="#050505" />
          </linearGradient>
          <linearGradient id="hp-band" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a4a4a" />
            <stop offset="1" stopColor="#111" />
          </linearGradient>
          <linearGradient id="hp-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8d8d8d" />
            <stop offset="0.5" stopColor="#e4e4e4" />
            <stop offset="1" stopColor="#6d6d6d" />
          </linearGradient>
        </defs>
        {/* headband: when the cap flies off, it settles down onto the bare head */}
        <g style={{ transformOrigin: '0px -22px', transform: open ? 'scaleY(0.48)' : 'none', transition: reduced ? 'none' : 'transform 600ms cubic-bezier(.3,1.4,.5,1) 120ms' }}>
        <path d="M-112 -22 Q-118 -162 0 -166 Q118 -162 112 -22" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <path d="M-112 -22 Q-118 -162 0 -166 Q118 -162 112 -22" fill="none" stroke="url(#hp-band)" strokeWidth={14} strokeLinecap="round" />
        <path d="M-70 -138 Q0 -160 70 -138" fill="none" stroke="#5a5a5a" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
        </g>
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            {/* metal slider from the band into the yoke */}
            <rect x={105} y={-40} width={8} height={26} rx={2} fill="url(#hp-metal)" stroke={INK} strokeWidth={2.5} />
            {/* yoke hugging the cup */}
            <path d="M96 -14 Q109 -26 122 -14" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <path d="M96 -14 Q109 -26 122 -14" fill="none" stroke="url(#hp-metal)" strokeWidth={3.5} strokeLinecap="round" />
            {/* ear cushion against the head */}
            <rect x={80} y={-14} width={20} height={76} rx={10} fill="#262626" stroke={INK} strokeWidth={4} />
            <path d="M86 -4 V52" stroke="#3d3d3d" strokeWidth={2} strokeLinecap="round" />
            {/* the cup */}
            <rect x={94} y={-18} width={36} height={84} rx={17} fill="url(#hp-shell)" stroke={INK} strokeWidth={5} />
            <rect x={101} y={-6} width={22} height={60} rx={11} fill="none" stroke={CAP} strokeWidth={3} />
            <path d="M104 -8 Q100 10 102 30" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.25} />
          </g>
        ))}
        {/* open head: a dark opening when the cap is off */}
        <ellipse cx={0} cy={-46} rx={66} ry={14} fill={INK} style={{ opacity: open ? 1 : 0, transition: 'opacity 200ms' }} />
      </svg>
    </div>
  )
}
