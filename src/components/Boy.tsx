import { useEffect, useReducer, useRef, type CSSProperties, type RefObject } from 'react'
import { prefersReducedMotion } from '../lib/env'

/**
 * Jahongir's character: an original jointed figure drawn in black (loose hoodie, wide pants,
 * chunky sneakers, messy hair and red headphones) with a thin light rim so he reads on the black site.
 * Every pose is a set of joint angles, so changing pose is a real movement, not a cross-fade,
 * and the walk is a continuous cycle rather than a couple of frames.
 *
 * Units: the figure stands on y = 0 and is about 478 units tall, facing right (+x).
 * Angles are in degrees: 0 points straight down, 90 forward, 180 straight up.
 */

export interface Rig {
  x: number // hip position
  y: number
  lean: number // torso, + forward
  head: number // head nod, + forward
  aF: [number, number] // front arm: shoulder, elbow (+ folds forward)
  aB: [number, number] // back arm
  lF: [number, number, number] // front leg: hip, knee (+ bends back), foot (+ toe up)
  lB: [number, number, number] // back leg
}

const T = 146 // hip to neck
const UA = 80 // upper arm
const FA = 72 // forearm
const TH = 110 // thigh
const SH = 106 // shin
const NECK = 16
const HEAD = 37
const STAND_Y = -(TH + SH + 12)
/** Height of the standing figure, the reference for every `height` prop. */
export const FIG_H = 478

export const POSES = {
  stand: { x: 0, y: STAND_Y, lean: 2, head: -3, aF: [10, -44], aB: [-4, -36], lF: [4, 0, 0], lB: [-4, 0, 0] },
  headhand: { x: 0, y: STAND_Y, lean: -3, head: -9, aF: [10, -44], aB: [150, 114], lF: [7, 0, 0], lB: [-7, 0, 0] },
  arms: { x: 0, y: STAND_Y, lean: -4, head: -7, aF: [4, 132], aB: [12, 124], lF: [8, 0, 0], lB: [-8, 0, 0] },
  crouch: { x: -40, y: -131, lean: 38, head: -26, aF: [-24, 58], aB: [-34, 66], lF: [80, 100, 0], lB: [66, 112, 0] },
  sit: { x: -50, y: -18, lean: -8, head: -6, aF: [73, 45], aB: [62, 52], lF: [150, 120, 0], lB: [138, 104, 0] },
} satisfies Record<string, Rig>
export type Pose = keyof typeof POSES

const rad = (d: number) => (d * Math.PI) / 180
const dir = (a: number): [number, number] => [Math.sin(rad(a)), Math.cos(rad(a))]
const add = (p: number[], d: number[], l: number): [number, number] => [p[0] + d[0] * l, p[1] + d[1] * l]
const perp = (d: number[]): [number, number] => [-d[1], d[0]]

export function mix(a: Rig, b: Rig, t: number): Rig {
  const m = (x: number, y: number) => x + (y - x) * t
  const mv = <N extends number[]>(x: N, y: N) => x.map((v, i) => m(v, y[i])) as N
  return { x: m(a.x, b.x), y: m(a.y, b.y), lean: m(a.lean, b.lean), head: m(a.head, b.head), aF: mv(a.aF, b.aF), aB: mv(a.aB, b.aB), lF: mv(a.lF, b.lF), lB: mv(a.lB, b.lB) }
}

/** Walk cycle at phase p (radians); one full turn is two steps. */
export function walkRig(p: number): Rig {
  const s = Math.sin(p)
  const c = Math.cos(p)
  return {
    x: 0,
    y: STAND_Y + 6 * Math.abs(s) - 2,
    lean: 5,
    head: -3 + Math.sin(p * 2) * 1.2,
    aF: [-22 * s, -26 - 12 * Math.max(0, -s)],
    aB: [22 * s, -26 - 12 * Math.max(0, s)],
    lF: [26 * s, 6 + 44 * Math.max(0, c) * Math.max(0, s + 0.6), -8 * Math.max(0, c)],
    lB: [-26 * s, 6 + 44 * Math.max(0, -c) * Math.max(0, -s + 0.6), -8 * Math.max(0, -c)],
  }
}
/** Distance the figure travels per radian of the walk cycle, so the feet do not slide. */
export const WALK_STRIDE = (2 * (TH + SH) * Math.sin(rad(26))) / Math.PI

/** A slow breath on top of any pose. */
function breathe(r: Rig, t: number): Rig {
  const b = Math.sin(t * 1.7)
  return { ...r, lean: r.lean + b * 0.9, head: r.head + Math.sin(t * 1.7 + 0.8) * 1.6, aF: [r.aF[0] + b * 1.2, r.aF[1]], aB: [r.aB[0] - b * 1.2, r.aB[1]] }
}

/** Every joint of a rig, in figure units. */
function joints(rig: Rig) {
  const H: [number, number] = [rig.x, rig.y]
  const up = dir(180 - rig.lean)
  const fw = perp(up)
  const N = add(H, up, T)
  const S = add(add(H, up, T * 0.88), fw, -2)
  const hd = dir(180 - rig.lean - rig.head)
  const C = add(N, hd, NECK + HEAD - 3)
  const arm = (a: [number, number]) => {
    const ua = a[0] + rig.lean
    const el = add(S, dir(ua), UA)
    const fa = ua + a[1]
    return { el, wr: add(el, dir(fa), FA), fa }
  }
  const leg = (l: [number, number, number], side: number) => {
    const hip = add(H, fw, side * 6)
    const kn = add(hip, dir(l[0]), TH)
    const sa = l[0] - l[1]
    const an = add(kn, dir(sa), SH)
    const fd = dir(90 + l[2])
    return { hip, kn, an, sa, toe: add(an, fd, 46), heel: add(an, fd, -12) }
  }
  return { H, up, fw, N, S, hd, hf: perp(hd), C, aF: arm(rig.aF), aB: arm(rig.aB), lF: leg(rig.lF, 1), lB: leg(rig.lB, -1) }
}

/** Visible box of a pose in figure units: [left, right, top], with room for hair and rim. */
function boxOf(rig: Rig): [number, number, number] {
  const j = joints(rig)
  const pts: number[][] = [j.N, j.S, j.aF.el, j.aF.wr, j.aB.el, j.aB.wr, j.lF.kn, j.lF.toe, j.lF.heel, j.lB.kn, j.lB.toe, j.lB.heel, add(j.H, j.fw, -46), add(j.N, j.fw, -46)]
  for (let a = 0; a < 360; a += 30) pts.push(add(j.C, dir(a), HEAD + 22))
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return [Math.min(...xs) - 14, Math.max(...xs) + 14, Math.min(...ys) - 6]
}
const BOX = Object.fromEntries(Object.entries(POSES).map(([k, r]) => [k, boxOf(r)])) as Record<Pose, [number, number, number]>

const INK = '#050505'
const RIM = 'rgb(242 239 232 / 0.62)'
const RIM_BACK = 'rgb(242 239 232 / 0.3)'
const SOFT = 'rgb(242 239 232 / 0.2)'
const RED = '#ff4d2e'

const seg = (a: number[], b: number[], w: number, color: string, key: string) => (
  <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
)
const poly = (pts: number[][]) => `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L')} Z`
const across = (p: number[], d: number[], half: number, key: string, color = SOFT) => {
  const n = perp(d)
  const a = add(p, n, half)
  const b = add(p, n, -half)
  return <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
}

/** Draws a rig: every part as a light rim, then black ink, back to front. */
export function Figure({ rig }: { rig: Rig }) {
  const j = joints(rig)
  const { H, up, fw, N, S, hd, hf, C } = j

  const arm = (a: ReturnType<typeof joints>['aF'], k: string, rim: string) => {
    const layer = (col: string, o: number) => [
      seg(S, a.el, 30 + o, col, `${k}u${o}`),
      seg(a.el, a.wr, 25 + o, col, `${k}f${o}`),
      <circle key={`${k}h${o}`} cx={a.wr[0]} cy={a.wr[1]} r={11 + o / 2} fill={col} />,
    ]
    return (
      <g key={k}>
        {layer(rim, 3)}
        {layer(INK, 0)}
        {across(add(a.el, dir(a.fa), FA - 14), dir(a.fa), 12, `${k}c`)}
      </g>
    )
  }

  const leg = (l: ReturnType<typeof joints>['lF'], k: string, rim: string) => {
    const layer = (col: string, o: number) => [
      seg(l.hip, l.kn, 38 + o, col, `${k}t${o}`),
      seg(l.kn, l.an, 31 + o, col, `${k}s${o}`),
      seg(l.heel, l.toe, 26 + o, col, `${k}x${o}`),
    ]
    const fd = dir(90 + 0)
    const s1 = add(l.heel, [0, 1], 11)
    const s2 = add(l.toe, [0, 1], 11)
    return (
      <g key={k}>
        {layer(rim, 3)}
        {layer(INK, 0)}
        {/* chunky light sole, the lace line and the pants hem */}
        <line x1={s1[0] - 6} y1={s1[1]} x2={s2[0] + 8} y2={s2[1]} stroke="rgb(242 239 232 / 0.85)" strokeWidth={5} strokeLinecap="round" />
        {across(add(l.an, fd, 14), fd, 7, `${k}l`, 'rgb(242 239 232 / 0.35)')}
        {across(add(l.kn, dir(l.sa), SH - 26), dir(l.sa), 16, `${k}h`)}
      </g>
    )
  }

  // loose hoodie, from the hem to the shoulders, with the hood bunched behind the neck
  const P = (u: number, f: number) => add(add(H, up, u), fw, f)
  const bodyD = poly([P(-14, -36), P(-16, 38), P(T * 0.45, 43), P(T * 0.8, 36), P(T * 0.97, 15), P(T * 1.02, -14), P(T * 0.86, -40), P(T * 0.4, -42)])
  const hood = add(add(N, up, -2), fw, -26)
  const pocketD = `M${P(4, -4).join(' ')} L${P(46, 4).join(' ')} L${P(48, 34).join(' ')} L${P(4, 32).join(' ')}`

  // head: skull, jaw toward the front, nose, eye, swept messy hair and headphones
  const Hp = (f: number, u: number) => add(add(C, hf, f), hd, u)
  const jawD = poly([Hp(-16, -8), Hp(30, -12), Hp(34, -30), Hp(16, -41), Hp(-12, -35)])
  const hairD = poly(
    [[-38, -6], [-54, 6], [-42, 14], [-56, 30], [-35, 30], [-42, 50], [-18, 42], [-12, 62], [2, 46], [16, 62], [22, 44], [42, 52], [36, 34], [56, 30], [41, 18], [50, 6], [36, 4]].map(([f, u]) => Hp(f, u)),
  )
  const nose = Hp(39, -10)
  const eye = Hp(21, 2)
  const cup = Hp(-6, -2)
  const tilt = (Math.atan2(hd[0], -hd[1]) * 180) / Math.PI // head tilt, to turn the ear cup with it
  const band = `M${Hp(-7, 12).join(' ')} Q${Hp(-8, 50).join(' ')} ${Hp(12, 50).join(' ')}`

  const rimFill = (d: string, w: number, key: string) => <path key={key} d={d} fill={RIM} stroke={RIM} strokeWidth={w + 3} strokeLinejoin="round" />
  const inkFill = (d: string, w: number, key: string) => <path key={key} d={d} fill={INK} stroke={INK} strokeWidth={w} strokeLinejoin="round" />

  return (
    <g>
      {arm(j.aB, 'aB', RIM_BACK)}
      {leg(j.lB, 'lB', RIM_BACK)}
      <circle cx={hood[0]} cy={hood[1]} r={27.5} fill={RIM} />
      {rimFill(bodyD, 16, 'br')}
      <circle cx={hood[0]} cy={hood[1]} r={26} fill={INK} />
      {inkFill(bodyD, 16, 'bi')}
      <path d={pocketD} fill="none" stroke={SOFT} strokeWidth={1.5} strokeLinejoin="round" />
      {across(P(-8, 1), up, 37, 'hem')}
      {[
        [P(T * 0.86, 10), P(T * 0.6, 14)],
        [P(T * 0.86, 19), P(T * 0.58, 24)],
      ].map((s, i) => (
        <line key={i} x1={s[0][0]} y1={s[0][1]} x2={s[1][0]} y2={s[1][1]} stroke="rgb(242 239 232 / 0.5)" strokeWidth={1.8} strokeLinecap="round" />
      ))}
      {leg(j.lF, 'lF', RIM)}
      {seg(N, add(N, hd, NECK + 4), 27, RIM, 'nr')}
      {seg(N, add(N, hd, NECK + 4), 24, INK, 'ni')}
      <circle cx={C[0]} cy={C[1]} r={HEAD + 1.5} fill={RIM} />
      {rimFill(jawD, 6, 'jr')}
      <circle cx={nose[0]} cy={nose[1]} r={8.5} fill={RIM} />
      {rimFill(hairD, 4, 'hr')}
      <circle cx={C[0]} cy={C[1]} r={HEAD} fill={INK} />
      {inkFill(jawD, 6, 'ji')}
      <circle cx={nose[0]} cy={nose[1]} r={7} fill={INK} />
      {inkFill(hairD, 4, 'hi')}
      <ellipse cx={eye[0]} cy={eye[1]} rx={2.8} ry={3.8} fill="rgb(242 239 232 / 0.9)" />
      {/* red headphones over the hair */}
      <path d={band} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" />
      <g transform={`translate(${cup[0]} ${cup[1]}) rotate(${tilt})`}>
        <rect x={-12} y={-17} width={24} height={34} rx={11} fill={RED} />
        <rect x={-3} y={-10} width={9} height={20} rx={4.5} fill="rgb(0 0 0 / 0.32)" />
      </g>
      {arm(j.aF, 'aF', RIM)}
    </g>
  )
}

function useTick() {
  return useReducer((x: number) => (x + 1) % 1e6, 0)[1]
}

interface Spring {
  from: Rig
  to: Rig
  t0: number
  cur: Rig // the pose without the breath, where the next change starts from
}

/**
 * One pose at a given height (px of the standing figure). Pose changes are animated joint by joint
 * with a little overshoot, and `idle` adds a slow breath. With `poses` the element keeps the size
 * of the largest of the poses it switches between, so the layout does not jump. The feet (or seat)
 * sit on the bottom edge.
 */
export function Boy({
  pose,
  height,
  idle = true,
  className = '',
  style,
  poses,
}: {
  pose: Pose
  height: number
  idle?: boolean
  rim?: boolean
  className?: string
  style?: CSSProperties
  poses?: Pose[]
}) {
  const list = poses ?? [pose]
  const left = Math.min(...list.map((p) => BOX[p][0]))
  const right = Math.max(...list.map((p) => BOX[p][1]))
  const top = Math.min(...list.map((p) => BOX[p][2]))
  const bottom = 14
  const unit = height / FIG_H
  const w = (right - left) * unit
  const h = (bottom - top) * unit
  const state = useRef<Spring>({ from: POSES[pose], to: POSES[pose], t0: 0, cur: POSES[pose] })

  useEffect(() => {
    const s = state.current
    if (s.to === POSES[pose]) return
    s.from = s.cur
    s.to = POSES[pose]
    s.t0 = performance.now()
  }, [pose])

  return (
    <span className={`relative inline-block ${className}`} style={{ width: w, height: h, ...style }} aria-hidden="true">
      <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} width={w} height={h} className="absolute inset-0 overflow-visible">
        <Animated state={state} idle={idle} />
      </svg>
    </span>
  )
}

/** Runs the pose spring and the breath while the figure is on screen. */
function Animated({ state, idle }: { state: RefObject<Spring>; idle: boolean }) {
  const force = useTick()
  const gRef = useRef<SVGGElement>(null)
  const rigRef = useRef<Rig>(state.current.to)
  useEffect(() => {
    let raf = 0
    const reduced = prefersReducedMotion()
    let visible = true
    const el = gRef.current?.ownerSVGElement
    const io = el ? new IntersectionObserver(([e]) => (visible = e.isIntersecting)) : null
    if (el && io) io.observe(el)
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible) return
      const s = state.current
      const k = reduced ? 1 : Math.min(1, (now - s.t0) / 560)
      // ease out with a small overshoot, so the body settles into the pose
      const e = k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2)
      s.cur = mix(s.from, s.to, e)
      if (k >= 1 && (!idle || reduced) && rigRef.current === s.cur) return
      rigRef.current = idle && !reduced ? breathe(s.cur, now / 1000) : s.cur
      force()
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
    }
  }, [state, idle, force])
  return (
    <g ref={gRef}>
      <Figure rig={rigRef.current} />
    </g>
  )
}

/**
 * Walks across its box, entering on the left and leaving on the right, then comes round again.
 * The hips move at the speed the feet push, so the steps stay planted.
 */
export function WalkingBoy({ height, className = '' }: { height: number; className?: string; rim?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const force = useTick()
  const st = useRef({ p: 0, x: -200 })
  const unit = height / FIG_H
  useEffect(() => {
    let raf = 0
    let last = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    if (box.current) io.observe(box.current)
    const reduced = prefersReducedMotion()
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      if (!visible || reduced) return
      const s = st.current
      const W = (box.current?.clientWidth ?? 800) / unit
      const dp = dt * 5.4 // radians per second: an unhurried stroll
      s.p += dp
      s.x += dp * WALK_STRIDE
      if (s.x > W + 160) s.x = -160
      force()
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [unit, force])
  const s = st.current
  const H = FIG_H * 1.06
  return (
    <div ref={box} className={`relative block w-full overflow-hidden ${className}`} style={{ height: height * 1.06 }} aria-hidden="true">
      <svg
        className="absolute bottom-0 left-0 overflow-visible"
        width={400 * unit}
        height={height * 1.06}
        viewBox={`-200 ${14 - H} 400 ${H}`}
        style={{ transform: `translateX(${(s.x - 200) * unit}px)` }}
      >
        <Figure rig={walkRig(s.p)} />
      </svg>
    </div>
  )
}

/** Just the head and shoulders, for the logo card. */
export function BoyBust({ className = '' }: { className?: string }) {
  const r = POSES.stand
  const j = joints(r)
  return (
    <svg viewBox={`${j.C[0] - 64} ${j.C[1] - 70} 128 300`} className={className} aria-hidden="true" preserveAspectRatio="xMidYMin slice">
      <Figure rig={r} />
    </svg>
  )
}
