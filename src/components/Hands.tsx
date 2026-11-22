/**
 * Original vector artwork for the intro: a robotic hand (left) and a human hand (right),
 * both pointing at the centre of a 1200 × 600 canvas. Fingertips sit at x ≈ 586 and x ≈ 614.
 */

/** A rounded finger segment from (x1,y1) to (x2,y2). */
function Seg({ x1, y1, x2, y2, w, fill, stroke, sw = 1.5 }: { x1: number; y1: number; x2: number; y2: number; w: number; fill: string; stroke?: string; sw?: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  return (
    <rect
      x={x1}
      y={y1 - w / 2}
      width={len}
      height={w}
      rx={w / 2}
      transform={`rotate(${ang} ${x1} ${y1})`}
      fill={fill}
      stroke={stroke}
      strokeWidth={sw}
    />
  )
}

function Joint({ x, y, r = 5 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 3} fill="url(#jointGlow)" />
      <circle cx={x} cy={y} r={r} fill="#0b1224" stroke="#8bd8ff" strokeWidth={1.5} />
      <circle cx={x} cy={y} r={r * 0.4} fill="#00a3ff" />
    </g>
  )
}

/** Chain of segments through points, with joints at each bend. */
function Finger({ pts, w, fill, stroke, joints }: { pts: [number, number][]; w: number; fill: string; stroke?: string; joints?: boolean }) {
  return (
    <g>
      {pts.slice(1).map((p, i) => (
        <Seg key={i} x1={pts[i][0]} y1={pts[i][1]} x2={p[0]} y2={p[1]} w={w * (1 - i * 0.08)} fill={fill} stroke={stroke} />
      ))}
      {joints && pts.slice(0, -1).map((p, i) => <Joint key={i} x={p[0]} y={p[1]} r={Math.max(3.5, w * 0.24 - i)} />)}
    </g>
  )
}

export function HandDefs() {
  return (
    <defs>
      <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3a4a6b" />
        <stop offset="0.45" stopColor="#1a2440" />
        <stop offset="1" stopColor="#0b1224" />
      </linearGradient>
      <linearGradient id="metalLight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c9d6ee" />
        <stop offset="0.5" stopColor="#7d8fb3" />
        <stop offset="1" stopColor="#36456a" />
      </linearGradient>
      <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f4f7ff" />
        <stop offset="0.6" stopColor="#c9dcf5" />
        <stop offset="1" stopColor="#8fb2dd" />
      </linearGradient>
      <radialGradient id="jointGlow">
        <stop offset="0" stopColor="#00a3ff" stopOpacity="0.8" />
        <stop offset="1" stopColor="#00a3ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="spark">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.25" stopColor="#8bd8ff" />
        <stop offset="0.6" stopColor="#2563ff" stopOpacity="0.5" />
        <stop offset="1" stopColor="#2563ff" stopOpacity="0" />
      </radialGradient>
      <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  )
}

/** Robotic hand, wrist at the left edge, index finger pointing right. */
export function RobotHand() {
  const plate = 'url(#metalLight)'
  const dark = 'url(#metal)'
  return (
    <g>
      {/* forearm with armour plates and a glowing conduit */}
      <Seg x1={-160} y1={322} x2={250} y2={312} w={74} fill={dark} stroke="#8bd8ff" sw={1} />
      <Seg x1={-120} y1={306} x2={235} y2={300} w={34} fill={plate} />
      <line x1={-150} y1={338} x2={240} y2={330} stroke="#00a3ff" strokeWidth={2.5} strokeLinecap="round" opacity={0.9} filter="url(#softGlow)" />
      {[40, 120, 200].map((x) => (
        <line key={x} x1={x} y1={286} x2={x - 2} y2={352} stroke="#030407" strokeWidth={2} opacity={0.6} />
      ))}
      {/* wrist */}
      <circle cx={262} cy={312} r={30} fill={dark} stroke="#8bd8ff" strokeWidth={1.5} />
      <circle cx={262} cy={312} r={14} fill="#0b1224" stroke="#00a3ff" strokeWidth={2} filter="url(#softGlow)" />
      {/* palm */}
      <path d="M282 280 L392 268 Q410 268 412 286 L414 336 Q412 356 392 358 L300 352 Q280 348 280 330 Z" fill={dark} stroke="#8bd8ff" strokeWidth={1.5} />
      <path d="M300 288 L384 280 L388 318 L304 324 Z" fill={plate} opacity={0.85} />
      <circle cx={344} cy={304} r={7} fill="#00a3ff" filter="url(#softGlow)" />
      {/* curled fingers (back to front) */}
      <Finger pts={[[404, 348], [438, 360], [452, 386], [438, 404]]} w={18} fill={plate} stroke="#36456a" joints />
      <Finger pts={[[408, 330], [448, 340], [466, 366], [454, 388]]} w={19} fill={plate} stroke="#36456a" joints />
      <Finger pts={[[410, 310], [454, 316], [476, 340], [466, 364]]} w={20} fill={plate} stroke="#36456a" joints />
      {/* thumb */}
      <Finger pts={[[330, 352], [372, 382], [414, 386]]} w={22} fill={plate} stroke="#36456a" joints />
      {/* index finger, extended */}
      <Finger pts={[[408, 286], [470, 284], [530, 285], [586, 288]]} w={21} fill={plate} stroke="#36456a" joints />
      <circle cx={584} cy={288} r={3} fill="#8bd8ff" filter="url(#softGlow)" />
    </g>
  )
}

/** One smooth finger: an outline stroke under a skin stroke, rounded caps and joins. */
function SoftFinger({ pts, w }: { pts: [number, number][]; w: number }) {
  const d = pts.map((p) => p.join(',')).join(' ')
  return (
    <g>
      <polyline points={d} fill="none" stroke="rgba(37,99,255,0.45)" strokeWidth={w + 2.5} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={d} fill="none" stroke="#dbe7f8" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={d} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={w * 0.28} strokeLinecap="round" strokeLinejoin="round" transform={`translate(0 ${-w * 0.22})`} />
    </g>
  )
}

/** Human hand, wrist at the right edge, index finger pointing left. */
export function HumanHand() {
  const skin = 'url(#skin)'
  const edge = 'rgba(37,99,255,0.35)'
  return (
    <g>
      {/* forearm */}
      <Seg x1={1360} y1={330} x2={940} y2={318} w={86} fill={skin} stroke={edge} sw={1} />
      {/* back of the hand */}
      <path d="M948 280 Q900 268 830 274 Q800 278 790 296 Q786 330 800 350 Q830 368 900 362 Q950 356 958 330 Z" fill={skin} stroke={edge} strokeWidth={1} />
      {/* knuckle shading */}
      <path d="M812 286 Q836 300 818 344" stroke="rgba(37,99,255,0.18)" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* curled fingers */}
      <SoftFinger pts={[[800, 348], [770, 362], [758, 388], [770, 404]]} w={22} />
      <SoftFinger pts={[[796, 330], [760, 340], [742, 366], [754, 388]]} w={23} />
      <SoftFinger pts={[[794, 312], [752, 316], [730, 340], [740, 362]]} w={24} />
      {/* thumb */}
      <SoftFinger pts={[[880, 360], [836, 386], [790, 388]]} w={27} />
      {/* index finger, extended */}
      <SoftFinger pts={[[800, 290], [736, 286], [672, 286], [614, 290]]} w={24} />
      {/* nail */}
      <rect x={616} y={281} width={16} height={9} rx={4.5} fill="rgba(255,255,255,0.75)" />
    </g>
  )
}
