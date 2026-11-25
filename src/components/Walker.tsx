import { useEffect, useRef, type MutableRefObject } from 'react'

/**
 * An original character (cap, hoodie, headphones) drawn in SVG and animated with forward kinematics.
 * The walk cycle is computed every frame: legs swing, knees bend, the lowest foot stays on the ground
 * (which makes the body bob naturally), the torso leans into the push and the hands stay on the wall.
 */

// Ink drawing on the light scene the wall uncovers: black outlines, a dotted grey shirt, light shorts, white socks and sneakers.
const INK = '#0a0a0a'
const WHITE = '#f6f5f2'
const SKIN = '#ecd3b4'
const SKIN_BACK = '#dcbf9c'
const HOODIE = 'url(#walker-shirt)'
const HOODIE_BACK = '#5c5c5c'
const PANTS = '#d6d5d0'
const PANTS_BACK = '#bdbcb7'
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
  const palms = [useRef<SVGGElement>(null), useRef<SVGGElement>(null)]
  const shadow = useRef<SVGEllipseElement>(null)
  const sweat = useRef<SVGGElement>(null)

  useEffect(() => {
    api.current = {
      pose(wallX, groundY, phi, s, effort) {
        const a = leg(phi)
        const b = leg(phi + Math.PI)
        const hipH = Math.max(a.footY, b.footY)
        // straining: a fine tremble that grows with effort
        const now = performance.now() / 1000
        const shake = Math.sin(now * 38) * 0.9 * effort
        const lean = 33 + 2.5 * Math.sin(phi * 2) * effort + shake
        // Arms solved with two-bone IK so both palms land flat on the wall at face height,
        // elbows bent and pointing down, the way you lean your weight into something heavy.
        const sh = rot(SHOULDER.x, SHOULDER.y, lean)
        const solve = (i: number) => {
          const d = (UPPER + FORE) * (i === 0 ? 0.8 : 0.74) + Math.sin(phi * 2 + i) * 2 * effort
          const tA = rad(-16 - i * 4) // aim slightly upward
          const k = Math.min(1, (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d))
          const uA = tA + Math.acos(k)
          const ex = UPPER * Math.cos(uA)
          const ey = UPPER * Math.sin(uA)
          const tx = d * Math.cos(tA)
          const ty = d * Math.sin(tA)
          const fA = Math.atan2(ty - ey, tx - ex)
          const deg = (r: number) => (r * 180) / Math.PI
          // a rect drawn along +y points at angle g - 90 + 180... rotation g gives direction (−sin g, cos g)
          const gU = deg(uA) - 90
          const gF = deg(fA) - 90
          return { u: gU - lean, f: gF - gU, palm: -gF, tx }
        }
        const arm = [solve(0), solve(1)]
        const reach = sh.x + arm[0].tx + 9
        const hipX = wallX / s - reach
        const hipY = groundY / s - hipH

        root.current?.setAttribute('transform', `scale(${s}) translate(${hipX.toFixed(2)} ${hipY.toFixed(2)})`)
        torso.current?.setAttribute('transform', `rotate(${lean.toFixed(2)})`)
        // head stays up, eyes on the wall
        head.current?.setAttribute('transform', `rotate(${(-24 + Math.sin(phi * 2) * 2 - shake).toFixed(2)} 10 -104)`)
        ;[a, b].forEach((l, i) => {
          legs[i].current?.setAttribute('transform', `rotate(${l.thigh.toFixed(2)})`)
          shins[i].current?.setAttribute('transform', `translate(0 ${L1}) rotate(${l.knee.toFixed(2)})`)
          // keep the planted foot flat; let the swinging foot point its toe down a little
          const flat = -(l.thigh + l.knee) + (l.swing ? 18 * Math.sin(((phi + i * Math.PI) % (2 * Math.PI)) - Math.PI) : 0)
          feet[i].current?.setAttribute('transform', `translate(0 ${L2}) rotate(${flat.toFixed(2)})`)
          uppers[i].current?.setAttribute('transform', `translate(${SHOULDER.x} ${SHOULDER.y}) rotate(${arm[i].u.toFixed(2)})`)
          fores[i].current?.setAttribute('transform', `translate(0 ${UPPER}) rotate(${arm[i].f.toFixed(2)})`)
          palms[i].current?.setAttribute('transform', `translate(0 ${FORE}) rotate(${arm[i].palm.toFixed(2)})`)
        })
        shadow.current?.setAttribute('cx', String(((a.footX + b.footX) / 2).toFixed(1)))
        shadow.current?.setAttribute('cy', String(hipH.toFixed(1)))
        if (sweat.current) sweat.current.style.opacity = effort > 0.5 ? '1' : '0.35'
        return hipX * s
      },
    }
  })

  const thigh = (back: boolean) => (
    <>
      <rect x={-9} y={10} width={18} height={L1 - 4} rx={8} fill={back ? SKIN_BACK : SKIN} stroke={INK} strokeWidth={2.4} />
      {/* shorts */}
      <path d={`M-14 -10 H14 L15 ${L1 * 0.62} Q0 ${L1 * 0.7} -15 ${L1 * 0.62} Z`} fill={back ? PANTS_BACK : PANTS} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <path d={`M-10 ${L1 * 0.5} Q-2 ${L1 * 0.54} 6 ${L1 * 0.48}`} fill="none" stroke={INK} strokeWidth={1.4} opacity={0.5} />
    </>
  )
  const shin = (back: boolean) => (
    <>
      <rect x={-8} y={-6} width={16} height={L2 + 2} rx={7} fill={back ? SKIN_BACK : SKIN} stroke={INK} strokeWidth={2.4} />
      {/* sock, scrunched */}
      <path d={`M-8.5 ${L2 - 20} H8.5 V${L2 + 1} H-8.5 Z`} fill={WHITE} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d={`M-7 ${L2 - 14} q3 -2 6 0 t6 0 M-7 ${L2 - 8} q3 -2 6 0 t6 0`} fill="none" stroke={INK} strokeWidth={1.2} opacity={0.6} />
    </>
  )
  const shoe = (
    <g>
      <path d="M-11 -6 H10 Q22 -6 30 2 Q34 8 28 10 H-13 Q-15 2 -11 -6 Z" fill={WHITE} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M-13 6 H30" stroke={INK} strokeWidth={2} />
      <path d="M2 -6 L8 2 M8 -6 L14 1" stroke={CAP} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  )
  const arm = (i: 0 | 1) => {
    const fill = i === 0 ? HOODIE : HOODIE_BACK
    return (
      <g ref={uppers[i]}>
        <rect x={-8} y={0} width={16} height={UPPER + 6} rx={8} fill={i === 0 ? SKIN : SKIN_BACK} stroke={INK} strokeWidth={2.4} />
        {/* short sleeve */}
        <path d={`M-12 -8 H12 L13 ${UPPER * 0.55} H-13 Z`} fill={fill} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
        <g ref={fores[i]}>
          <rect x={-7.5} y={-4} width={15} height={FORE} rx={7.5} fill={i === 0 ? SKIN : SKIN_BACK} stroke={INK} strokeWidth={2.4} />
          {/* a watch on the front wrist */}
          {i === 0 && <rect x={-8.5} y={FORE - 14} width={17} height={6} rx={2} fill={INK} />}
          {/* palm pressed flat on the wall, fingers up */}
          <g ref={palms[i]}>
            <path d="M-4 6 Q-10 0 -8 -10 L-7 -24 Q-6 -29 -2 -28 L-1 -18 L0 -30 Q1 -35 5 -33 L5 -18 L7 -28 Q9 -32 12 -29 L10 -10 Q10 4 4 8 Z" fill={SKIN} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
            <path d="M-8 -6 Q-14 -8 -14 -14" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
          </g>
        </g>
      </g>
    )
  }

  return (
    <g ref={root}>
      <defs>
        <pattern id="walker-shirt" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#6b6b6b" />
          <circle cx="3" cy="3" r="2.2" fill={WHITE} />
          <circle cx="9" cy="9" r="1.4" fill={WHITE} opacity={0.75} />
        </pattern>
      </defs>
      <ellipse ref={shadow} rx={46} ry={6} fill="#000" opacity={0.18} />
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
        {/* short-sleeved shirt, worn loose */}
        <path d="M-27 12 L-30 -66 Q-30 -98 -6 -101 L16 -101 Q34 -99 33 -68 L31 12 Q2 18 -27 12 Z" fill={HOODIE} stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
        {/* collar and placket */}
        <path d="M-4 -101 L6 -88 L16 -101" fill={WHITE} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M6 -88 V8" stroke={INK} strokeWidth={1.6} opacity={0.6} />
        <circle cx={9} cy={-70} r={1.6} fill={INK} />
        <circle cx={9} cy={-48} r={1.6} fill={INK} />
        <circle cx={9} cy={-26} r={1.6} fill={INK} />
        {/* folds where he leans into the push */}
        <path d="M-22 -40 Q-12 -36 -6 -44 M-18 -10 Q-8 -6 0 -14" fill="none" stroke={INK} strokeWidth={1.6} opacity={0.55} />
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
          {/* headphones worn on the ears, band over the cap */}
          <path d="M-2 -138 Q-4 -168 14 -170 Q32 -170 30 -150" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M-2 -138 Q-4 -168 14 -170 Q32 -170 30 -150" fill="none" stroke="#3a3a3a" strokeWidth={2.4} strokeLinecap="round" />
          <rect x={-9} y={-138} width={14} height={24} rx={6} fill="#262626" stroke={INK} strokeWidth={2.2} />
          <rect x={-6} y={-134} width={5} height={16} rx={2.5} fill={CAP} />
          <g ref={sweat} style={{ transition: 'opacity .3s' }}>
            <path d="M44 -150 q3 5 0 7 q-3 -2 0 -7z" fill="#7fb7ff" stroke={INK} strokeWidth={1} />
            <path d="M50 -142 q2.5 4 0 6 q-2.5 -2 0 -6z" fill="#7fb7ff" stroke={INK} strokeWidth={1} />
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
