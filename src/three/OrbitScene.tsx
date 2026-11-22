import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { makeGlowTexture } from './shaders'

export interface OrbitTile {
  key: string
  src: string
  /** Index into the list of unique screens (for the counter). */
  screen: number
}

export interface OrbitHandle {
  /** Screen rect of a tile right now (for the expand / shrink animation). */
  rectOf: (tile: number) => DOMRect | null
  /** Rotate by a number of tiles (keyboard). */
  nudge: (dir: number) => void
}

interface Props {
  screens: string[]
  active: boolean
  reduced: boolean
  compact: boolean
  /** Slows the spin while a project window is open. */
  calm: boolean
  onOpen: (tile: number, screen: number) => void
  onFront: (screen: number) => void
  handle: React.MutableRefObject<OrbitHandle | null>
}

const R = 1
const BAND = (17 * Math.PI) / 180 // height of one ring of tiles
const GAP = 0.022

/** Build curved tiles ring by ring so the sphere is evenly covered ("disco ball"). */
function buildLayout(screenCount: number) {
  const tiles: { phiStart: number; phiLength: number; thetaStart: number; thetaLength: number; screen: number; center: THREE.Vector3 }[] = []
  const centers = [8.5, 25.5, 42.5, 59.5].flatMap((d) => [d, -d]).sort((a, b) => b - a)
  let k = 0
  centers.forEach((latDeg, ring) => {
    const lat = (latDeg * Math.PI) / 180
    const tileW = (BAND - GAP) * 1.55 // keep the 16:10 screenshots close to their real shape
    const n = Math.max(4, Math.floor((2 * Math.PI * Math.cos(lat)) / (tileW + GAP)))
    const step = (2 * Math.PI) / n
    const offset = ring % 2 ? step / 2 : 0
    for (let i = 0; i < n; i++) {
      const phiStart = offset + i * step
      const thetaCenter = Math.PI / 2 - lat
      const thetaStart = thetaCenter - (BAND - GAP) / 2
      const phiMid = phiStart + (step - GAP) / 2
      // spread repeats far apart: walk the screen list with a co-prime stride
      const screen = (k * 11) % screenCount
      const center = new THREE.Vector3(-Math.cos(phiMid) * Math.sin(thetaCenter), Math.cos(thetaCenter), Math.sin(phiMid) * Math.sin(thetaCenter))
      tiles.push({ phiStart, phiLength: step - GAP / Math.max(0.35, Math.cos(lat)), thetaStart, thetaLength: BAND - GAP, screen, center })
      k++
    }
  })
  return tiles
}

export default function OrbitScene(props: Props) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 4.2], fov: 35, near: 0.1, far: 50 }}
      frameloop={props.active ? 'always' : 'never'}
      aria-hidden="true"
    >
      <Ball {...props} />
    </Canvas>
  )
}

function Ball({ screens, reduced, compact, calm, onOpen, onFront, handle }: Props) {
  const { camera, gl, size } = useThree()
  const group = useRef<THREE.Group>(null)
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  const hovered = useRef(-1)
  const rot = useRef({ x: -0.18, y: 0, vx: 0, vy: 0, targetY: null as number | null })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const lastFront = useRef(-1)

  const layout = useMemo(() => buildLayout(screens.length), [screens.length])
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader()
    return screens.map((src) => {
      const t = loader.load(src)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 4
      t.generateMipmaps = true
      return t
    })
  }, [screens])
  const materials = useMemo(() => textures.map((map) => new THREE.MeshBasicMaterial({ map, side: THREE.FrontSide, toneMapped: false })), [textures])
  const geometries = useMemo(
    () => layout.map((t) => new THREE.SphereGeometry(R, 12, 6, t.phiStart, t.phiLength, t.thetaStart, t.thetaLength)),
    [layout],
  )
  const glow = useMemo(() => new THREE.CanvasTexture(makeGlowTexture('rgba(37,99,255,0.55)')), [])

  // Camera distance: keep the whole ball in view on any screen
  useEffect(() => {
    const aspect = size.width / size.height
    const fit = aspect < 1 ? 4.6 / Math.max(0.55, aspect) : compact ? 4.6 : 4.1
    camera.position.set(0, 0, fit)
    camera.lookAt(0, 0, 0)
  }, [camera, size, compact])

  // Drag to spin (pointer events on the canvas element)
  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = 'pan-y'
    const down = (e: PointerEvent) => {
      drag.current = { x: e.clientX, y: e.clientY }
      rot.current.targetY = null
    }
    const move = (e: PointerEvent) => {
      const d = drag.current
      if (!d) return
      const dx = e.clientX - d.x
      const dy = e.clientY - d.y
      d.x = e.clientX
      d.y = e.clientY
      rot.current.y += dx * 0.006
      rot.current.x = THREE.MathUtils.clamp(rot.current.x + dy * 0.004, -0.6, 0.6)
      rot.current.vy = dx * 0.0035
      rot.current.vx = dy * 0.002
    }
    const up = () => (drag.current = null)
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [gl])

  // Public handle
  useEffect(() => {
    const v = new THREE.Vector3()
    handle.current = {
      rectOf(i) {
        const mesh = meshes.current[i]
        if (!mesh) return null
        const pos = (mesh.geometry as THREE.BufferGeometry).attributes.position as THREE.BufferAttribute
        const canvas = gl.domElement.getBoundingClientRect()
        let minX = Infinity
        let minY = Infinity
        let maxX = -Infinity
        let maxY = -Infinity
        for (let j = 0; j < pos.count; j += 3) {
          v.fromBufferAttribute(pos, j).applyMatrix4(mesh.matrixWorld).project(camera)
          const x = canvas.left + ((v.x + 1) / 2) * canvas.width
          const y = canvas.top + ((1 - v.y) / 2) * canvas.height
          minX = Math.min(minX, x)
          maxX = Math.max(maxX, x)
          minY = Math.min(minY, y)
          maxY = Math.max(maxY, y)
        }
        return new DOMRect(minX, minY, maxX - minX, maxY - minY)
      },
      nudge(dir) {
        rot.current.targetY = (rot.current.targetY ?? rot.current.y) + dir * ((2 * Math.PI) / 13)
      },
    }
    return () => {
      handle.current = null
    }
  }, [camera, gl, handle])

  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    const r = rot.current
    if (!drag.current) {
      if (r.targetY !== null) {
        r.y += (r.targetY - r.y) * Math.min(1, dt * 6)
        if (Math.abs(r.targetY - r.y) < 0.001) r.targetY = null
      } else {
        r.y += r.vy
        r.vy *= 0.95
        if (!reduced) r.y += dt * (calm ? 0.035 : 0.09)
      }
      r.x += r.vx
      r.vx *= 0.9
      r.x += (-0.18 - r.x) * dt * 0.6
    }
    const g = group.current
    if (!g) return
    g.rotation.set(r.x, r.y, 0)
    // hover pop-out and front tile detection
    let best = -1
    let bestZ = -Infinity
    meshes.current.forEach((m, i) => {
      if (!m) return
      const target = i === hovered.current ? 1.06 : 1
      const s = m.scale.x + (target - m.scale.x) * Math.min(1, dt * 10)
      m.scale.setScalar(s)
      tmp.copy(layout[i].center).applyEuler(g.rotation)
      if (tmp.z > bestZ) {
        bestZ = tmp.z
        best = i
      }
    })
    if (best >= 0 && layout[best].screen !== lastFront.current) {
      lastFront.current = layout[best].screen
      onFront(layout[best].screen)
    }
  })

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    hovered.current = i
    document.body.dataset.orbitHover = '1'
  }
  const out = (i: number) => () => {
    if (hovered.current === i) hovered.current = -1
    delete document.body.dataset.orbitHover
  }
  const click = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > 6) return // it was a drag
    onOpen(i, layout[i].screen)
  }

  return (
    <>
      <sprite scale={[5.2, 5.2, 1]} position={[0, 0, -1.4]}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.9} />
      </sprite>
      <group ref={group}>
        {/* dark core so gaps read as depth */}
        <mesh>
          <sphereGeometry args={[R * 0.985, 48, 32]} />
          <meshBasicMaterial color="#04070f" />
        </mesh>
        {layout.map((t, i) => (
          <mesh
            key={i}
            ref={(m) => {
              meshes.current[i] = m
            }}
            geometry={geometries[i]}
            material={materials[t.screen]}
            onPointerOver={over(i)}
            onPointerOut={out(i)}
            onClick={click(i)}
          />
        ))}
      </group>
      {/* rim light */}
      <mesh scale={1.06}>
        <sphereGeometry args={[R, 48, 32]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          vertexShader={`varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`}
          fragmentShader={`varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(vec3(0.0,0.64,1.0)*f, f*0.8); }`}
        />
      </mesh>
    </>
  )
}
