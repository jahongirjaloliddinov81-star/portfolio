import { useEffect, useRef, type MutableRefObject } from 'react'

/**
 * An original character (cap, hoodie, headphones) drawn in SVG and animated with forward kinematics.
 * The walk cycle is computed every frame: legs swing, knees bend, the lowest foot stays on the ground
 * (which makes the body bob naturally), the torso leans into the push and the hands stay on the wall.
 */

const INK = '#0a0a0a'
const BONE = '#ece7dd'
const SKIN = '#e6c9a5'
const HOODIE = '#1d1d1d'
const HOODIE_BACK = '#141414'
const PANTS = '#2b2f36'
const PANTS_BACK = '#1f2228'
const CAP = '#ff4d2e'

const L1 = 58 // thigh
const L2 = 56 // shin
const SHOULDER = { x: 8, y: -86 }
const UPPER = 42
const FORE = 44

const rad = (d: number) => (d * Math.PI) / 180
const rot = (x: number, y: number, deg: number) => {
  const a = rad(deg)
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }
}

/** Leg angles for a phase (radians). Stance: phi 0..PI (foot planted, sweeping back). Swing: PI..2PI. */
function leg(phi: number) {
  const p = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  const thigh = 20 + 25 * Math.cos(p) // degrees, + = back
  const knee = p < Math.PI ? 6 + 6 * Math.sin(p) : 8 + 58 * Math.sin(p - Math.PI)
  const footY = L1 * Math.cos(rad(thigh)) + L2 * Math.cos(rad(thigh + knee))
  const footX = -(L1 * Math.sin(rad(thigh)) + L2 * Math.sin(rad(thigh + knee)))
  return { thigh, knee, footY, footX, swing: p >= Math.PI }
}

/** Horizontal distance a planted foot travels in one stance, used to match steps to speed. */
export const STRIDE = Math.abs(leg(0).footX - leg(Math.PI - 0.001).footX)

export interface WalkerApi {
  /** Place the character so its hands touch `wallX`, standing on `groundY`. Returns the hip x. */
  pose: (wallX: number, groundY: number, phi: number, scale: number, effort: number) => number
}

export function Walker({ api }: { api: MutableRefObject<WalkerApi | null> }) {
  const root = useRef<SVGGElement>(null)
  const torso = useRef<SVGGElement>(null)
  const head = useRef<SVGGElement>(null)
  const legs = [useRef<SVGGElement>(null), useRef<SVGGElement>(null)]
  const shins = [useRef<SVGGElement>(null), useRef<SVGGElement>(null)]
  const feet = [useRef<SVGGElement>(null), useRef<SVGGElement>(null)]
  const uppers = [useRef<SVGGElement>(null), useRef<SVGGElement>(null)]
  const fores = [useRef<SVGGElement>(null), useRef<SVGGElement>(null)]
  const shadow = useRef<SVGEllipseElement>(null)
  const sweat = useRef<SVGGElement>(null)

  useEffect(() => {
    api.current = {
      pose(wallX, groundY, phi, s, effort) {
        const a = leg(phi)
        const b = leg(phi + Math.PI)
        const hipH = Math.max(a.footY, b.footY)
        const lean = 26 + 3 * Math.sin(phi * 2) * effort
        // arms: slight give-and-push with each step
        const push = Math.sin(phi * 2) * 4 * effort
        const arm = [
          { u: -112 + push, f: 22 - push },
          { u: -104 - push, f: 16 + push },
        ]
        // where the front hand ends up, relative to the hip
        const sh = rot(SHOULDER.x, SHOULDER.y, lean)
        const g1 = lean + arm[0].u
        const el = rot(0, UPPER, g1)
        const hd = rot(0, FORE + 8, g1 + arm[0].f)
        const reach = sh.x + el.x + hd.x
        const hipX = wallX / s - reach
        const hipY = groundY / s - hipH

        root.current?.setAttribute('transform', `scale(${s}) translate(${hipX.toFixed(2)} ${hipY.toFixed(2)})`)
        torso.current?.setAttribute('transform', `rotate(${lean.toFixed(2)})`)
        head.current?.setAttribute('transform', `rotate(${(-12 + Math.sin(phi * 2) * 2).toFixed(2)} 10 -104)`)
        ;[a, b].forEach((l, i) => {
          legs[i].current?.setAttribute('transform', `rotate(${l.thigh.toFixed(2)})`)
          shins[i].current?.setAttribute('transform', `translate(0 ${L1}) rotate(${l.knee.toFixed(2)})`)
          // keep the planted foot flat; let the swinging foot point its toe down a little
          const flat = -(l.thigh + l.knee) + (l.swing ? 18 * Math.sin(((phi + i * Math.PI) % (2 * Math.PI)) - Math.PI) : 0)
          feet[i].current?.setAttribute('transform', `translate(0 ${L2}) rotate(${flat.toFixed(2)})`)
          uppers[i].current?.setAttribute('transform', `translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${arm[i].u.toFixed(2)})`)
          fores[i].current?.setAttribute('transform', `translate(0 ${UPPER}) rotate(${arm[i].f.toFixed(2)})`)
        })
        shadow.current?.setAttribute('cx', String(((a.footX + b.footX) / 2).toFixed(1)))
        shadow.current?.setAttribute('cy', String(hipH.toFixed(1)))
        if (sweat.current) sweat.current.style.opacity = effort > 0.5 && Math.sin(phi * 0.7) > 0.6 ? '1' : '0'
        return hipX * s
      },
    }
  })

  const thigh = (back: boolean) => (
    <rect x={-12} y={-8} width={24} height={L1 + 12} rx={11} fill={back ? PANTS_BACK : PANTS} stroke={BONE} strokeWidth={2.6} />
  )
  const shin = (back: boolean) => (
    <>
      <rect x={-10} y={-6} width={20} height={L2 + 4} rx={9} fill={back ? PANTS_BACK : PANTS} stroke={BONE} strokeWidth={2.6} />
      <rect x={-7} y={L2 - 8} width={14} height={9} rx={2} fill={BONE} stroke={INK} strokeWidth={1.6} />
    </>
  )
  const shoe = (
    <g>
      <path d="M-11 -6 H10 Q22 -6 30 2 Q34 8 28 10 H-13 Q-15 2 -11 -6 Z" fill={BONE} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M-13 6 H30" stroke={INK} strokeWidth={2} />
      <path d="M2 -6 L8 2 M8 -6 L14 1" stroke={CAP} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  )
  const arm = (i: 0 | 1) => {
    const fill = i === 0 ? HOODIE : HOODIE_BACK
    return (
      <g ref={uppers[i]}>
        <rect x={-10} y={-6} width={20} height={UPPER + 10} rx={10} fill={fill} stroke={BONE} strokeWidth={2.6} />
        <g ref={fores[i]}>
          <rect x={-9} y={-4} width={18} height={FORE} rx={9} fill={fill} stroke={BONE} strokeWidth={2.6} />
          <path d={`M-9 ${FORE - 8} H9`} stroke={BONE} strokeWidth={2} />
          {/* hand, flat against the wall */}
          <path d={`M-8 ${FORE - 2} Q-9 ${FORE + 12} 0 ${FORE + 14} Q10 ${FORE + 12} 9 ${FORE - 2} Z`} fill={SKIN} stroke={INK} strokeWidth={2} />
        </g>
      </g>
    )
  }

  return (
    <g ref={root}>
      <ellipse ref={shadow} rx={46} ry={6} fill="#000" opacity={0.55} />
      {/* back limbs */}
      <g ref={legs[1]}>
        {thigh(true)}
        <g ref={shins[1]}>
          {shin(true)}
          <g ref={feet[1]}>{shoe}</g>
        </g>
      </g>
      <g ref={torso}>
        {arm(1)}
        {/* hoodie */}
        <path d="M-27 8 L-31 -66 Q-31 -98 -6 -101 L16 -101 Q34 -99 33 -68 L29 8 Z" fill={HOODIE} stroke={BONE} strokeWidth={2.8} strokeLinejoin="round" />
        <path d="M-20 -99 Q-34 -112 -16 -120 Q-2 -124 4 -110" fill={HOODIE} stroke={BONE} strokeWidth={2.6} />
        <path d="M-15 -22 H17 L21 -2 H-19 Z" fill="none" stroke={BONE} strokeWidth={2} strokeLinejoin="round" />
        <path d="M2 -98 L0 -76 M12 -98 L13 -78" stroke={BONE} strokeWidth={1.8} strokeLinecap="round" />
        <path d="M-27 2 H29" stroke={BONE} strokeWidth={2} />
        {/* code on the back: a small nod */}
        <text x={-22} y={-50} fill={CAP} fontFamily="JetBrains Mono, monospace" fontSize={11} fontWeight={600}>
          {'</>'}
        </text>
        {/* headphones around the neck */}
        <path d="M-6 -104 Q8 -92 24 -102" fill="none" stroke={BONE} strokeWidth={3} />
        <ellipse cx={-6} cy={-103} rx={6} ry={8} fill={INK} stroke={BONE} strokeWidth={2.2} />
        <g ref={head}>
          {/* neck + head */}
          <rect x={2} y={-112} width={14} height={14} fill={SKIN} stroke={INK} strokeWidth={2} />
          <circle cx={12} cy={-128} r={22} fill={SKIN} stroke={INK} strokeWidth={2.4} />
          <path d="M-8 -128 Q-10 -140 0 -146 L4 -128 Z" fill={INK} />
          <ellipse cx={0} cy={-126} rx={4.5} ry={6} fill={SKIN} stroke={INK} strokeWidth={2} />
          {/* face: squeezed eye, brow, effort mouth */}
          <path d="M20 -131 Q24 -134 28 -131" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M18 -138 L29 -136" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M33 -126 Q37 -123 33 -119" fill={SKIN} stroke={INK} strokeWidth={2} />
          <path d="M24 -114 Q28 -117 31 -113" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
          <circle cx={22} cy={-121} r={3} fill={CAP} opacity={0.35} />
          {/* cap */}
          <path d="M-11 -132 Q-10 -156 13 -157 Q35 -156 36 -136 Z" fill={CAP} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M31 -138 Q46 -140 54 -133 Q46 -130 30 -132 Z" fill={CAP} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
          <path d="M12 -157 V-134" stroke={INK} strokeWidth={1.6} opacity={0.5} />
          <circle cx={12} cy={-157} r={2.4} fill={INK} />
          <g ref={sweat} style={{ transition: 'opacity .3s' }}>
            <path d="M44 -150 q3 5 0 7 q-3 -2 0 -7z" fill={BONE} />
            <path d="M50 -142 q2.5 4 0 6 q-2.5 -2 0 -6z" fill={BONE} />
          </g>
        </g>
        {arm(0)}
      </g>
      {/* front leg */}
      <g ref={legs[0]}>
        {thigh(false)}
        <g ref={shins[0]}>
          {shin(false)}
          <g ref={feet[0]}>{shoe}</g>
        </g>
      </g>
    </g>
  )
}
