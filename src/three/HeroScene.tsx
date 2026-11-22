import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap } from '../lib/scroll'
import { coreFragment, coreVertex, makeGlowTexture, particleFragment, particleVertex } from './shaders'
import { projects } from '../data/projects'
import type { Tier } from '../lib/env'

interface Props {
  tier: Tier
  active: boolean
  reduced: boolean
  onCoreClick?: () => void
}

/** The hero "digital universe": particles, a living core, orbit rings and floating project previews. */
export default function HeroScene({ tier, active, reduced, onCoreClick }: Props) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, tier === 'high' ? 1.75 : 1.25]}
      gl={{ antialias: tier !== 'low', alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 9], fov: 45, near: 0.1, far: 100 }}
      frameloop={active ? 'always' : 'never'}
      aria-hidden="true"
    >
      <Universe tier={tier} reduced={reduced} onCoreClick={onCoreClick} />
    </Canvas>
  )
}

function Universe({ tier, reduced, onCoreClick }: Omit<Props, 'active'>) {
  const { camera, scene, size } = useThree()
  const mouse = useRef(new THREE.Vector2(10, 10))
  const smooth = useRef(new THREE.Vector2(0, 0))
  const scrollP = useRef(0)
  const group = useRef<THREE.Group>(null)
  const dolly = useRef({ z: 0 })

  useEffect(() => {
    scene.fog = new THREE.FogExp2(0x030407, 0.045)
    const onMove = (e: PointerEvent) => {
      mouse.current.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
    }
    const onScroll = () => {
      scrollP.current = Math.min(1, scrollY / innerHeight)
    }
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      removeEventListener('pointermove', onMove)
      removeEventListener('scroll', onScroll)
    }
  }, [scene])

  const isNarrow = size.width < 768

  useFrame((_, dt) => {
    const k = reduced ? 1 : Math.min(1, dt * 2.5)
    smooth.current.x += (mouse.current.x - smooth.current.x) * k
    smooth.current.y += (mouse.current.y - smooth.current.y) * k
    const mx = Math.abs(mouse.current.x) > 2 ? 0 : smooth.current.x
    const my = Math.abs(mouse.current.y) > 2 ? 0 : smooth.current.y
    const s = scrollP.current
    camera.position.x = mx * 0.9
    camera.position.y = my * 0.6 - s * 1.4
    camera.position.z = (isNarrow ? 12 : 9) + s * 4 - dolly.current.z
    camera.lookAt(isNarrow ? 0 : 1.6, -s * 0.6, 0)
    if (group.current && !reduced) group.current.rotation.y += dt * 0.04
  })

  const handleCore = () => {
    onCoreClick?.()
    if (reduced) return
    gsap.timeline().to(dolly.current, { z: 3.2, duration: 1.1, ease: 'expo.out' }).to(dolly.current, { z: 0, duration: 1.8, ease: 'power3.inOut' }, '+=0.5')
  }

  const offsetX = isNarrow ? 0 : 1.6
  const offsetY = isNarrow ? 2.6 : 0
  return (
    <>
      <group position={[offsetX, offsetY, 0]}>
        <Particles count={tier === 'low' ? 2200 : tier === 'mid' ? 5000 : 8000} reduced={reduced} mouse={mouse} />
      </group>
      <group ref={group} position={[offsetX, offsetY, 0]}>
        <Glow />
        <Core reduced={reduced} onClick={handleCore} />
        <Rings reduced={reduced} />
        {tier !== 'low' && <Previews reduced={reduced} />}
      </group>
    </>
  )
}

function Particles({ count, reduced, mouse }: { count: number; reduced: boolean; mouse: React.RefObject<THREE.Vector2> }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const { gl } = useThree()
  const burst = useRef({ v: 0 })

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const scale = new Float32Array(count)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      // mix of a dense shell around the core and a deep star field
      const shell = i < count * 0.55
      const r = shell ? 2.6 + Math.pow(Math.random(), 2) * 4 : 8 + Math.random() * 22
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th)
      pos[i * 3 + 1] = r * Math.cos(ph) * (shell ? 0.55 : 1)
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th)
      scale[i] = shell ? 0.6 + Math.random() * 1.4 : 0.4 + Math.random() * 0.9
      seed[i] = Math.random()
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aScale', new THREE.BufferAttribute(scale, 1))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
    return g
  }, [count])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 26 },
      uMouse: { value: new THREE.Vector2(10, 10) },
      uBurst: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
    }),
    [gl],
  )

  useEffect(() => {
    const onBurst = () => {
      if (reduced) return
      gsap.timeline().to(burst.current, { v: 1, duration: 0.6, ease: 'expo.out' }).to(burst.current, { v: 0, duration: 2.2, ease: 'power3.inOut' })
    }
    addEventListener('core-burst', onBurst)
    return () => removeEventListener('core-burst', onBurst)
  }, [reduced])

  useFrame((state) => {
    if (!mat.current) return
    mat.current.uniforms.uTime.value = reduced ? 0 : state.clock.elapsedTime
    mat.current.uniforms.uMouse.value.copy(mouse.current)
    mat.current.uniforms.uBurst.value = burst.current.v
  })

  return (
    <points geometry={geo}>
      <shaderMaterial
        ref={mat}
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function Core({ reduced, onClick }: { reduced: boolean; onClick: () => void }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const mesh = useRef<THREE.Mesh>(null)
  const wire = useRef<THREE.LineSegments>(null)
  const pulse = useRef({ v: 0 })
  const hover = useRef(0)
  const hovered = useRef(false)

  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPulse: { value: 0 } }), [])
  const wireGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)), [])

  useFrame((state, dt) => {
    const t = reduced ? 0 : state.clock.elapsedTime
    if (mat.current) {
      mat.current.uniforms.uTime.value = t
      mat.current.uniforms.uPulse.value = pulse.current.v
    }
    hover.current += ((hovered.current ? 1 : 0) - hover.current) * Math.min(1, dt * 6)
    const sc = 1 + hover.current * 0.06 + pulse.current.v * 0.12
    mesh.current?.scale.setScalar(sc)
    if (wire.current) {
      wire.current.rotation.y = -t * 0.12
      wire.current.rotation.x = t * 0.05
      wire.current.scale.setScalar(sc * (1 + pulse.current.v * 0.4))
    }
  })

  const click = () => {
    dispatchEvent(new Event('core-burst'))
    if (!reduced) gsap.timeline().to(pulse.current, { v: 1, duration: 0.35, ease: 'power4.out' }).to(pulse.current, { v: 0, duration: 1.8, ease: 'elastic.out(1, 0.4)' })
    onClick()
  }

  return (
    <group>
      <mesh
        ref={mesh}
        onClick={click}
        onPointerOver={() => {
          hovered.current = true
          document.body.dataset.coreHover = '1'
        }}
        onPointerOut={() => {
          hovered.current = false
          delete document.body.dataset.coreHover
        }}
      >
        <icosahedronGeometry args={[1.35, 24]} />
        <shaderMaterial ref={mat} vertexShader={coreVertex} fragmentShader={coreFragment} uniforms={uniforms} />
      </mesh>
      <lineSegments ref={wire} geometry={wireGeo}>
        <lineBasicMaterial color="#00a3ff" transparent opacity={0.25} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
    </group>
  )
}

function Glow() {
  const tex = useMemo(() => new THREE.CanvasTexture(makeGlowTexture()), [])
  return (
    <sprite scale={[9, 9, 1]} position={[0, 0, -1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.9} />
    </sprite>
  )
}

function Rings({ reduced }: { reduced: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([])
  const rings = useMemo(
    () => [
      { r: 2.5, tilt: [1.25, 0.2, 0], speed: 0.25, opacity: 0.35 },
      { r: 3.1, tilt: [1.05, -0.5, 0.3], speed: -0.18, opacity: 0.22 },
      { r: 3.8, tilt: [1.45, 0.6, -0.2], speed: 0.12, opacity: 0.16 },
    ],
    [],
  )
  useFrame((_, dt) => {
    if (reduced) return
    refs.current.forEach((g, i) => g && (g.rotation.z += dt * rings[i].speed))
  })
  return (
    <>
      {rings.map((r, i) => (
        <group key={i} rotation={r.tilt as [number, number, number]}>
          <group ref={(el) => (refs.current[i] = el)}>
            <mesh>
              <torusGeometry args={[r.r, 0.004, 6, 220]} />
              <meshBasicMaterial color="#8bd8ff" transparent opacity={r.opacity} depthWrite={false} />
            </mesh>
            {/* satellite */}
            <mesh position={[r.r, 0, 0]}>
              <sphereGeometry args={[0.045 + i * 0.01, 12, 12]} />
              <meshBasicMaterial color={i === 0 ? '#ffffff' : '#00a3ff'} />
            </mesh>
            <mesh position={[-r.r * 0.7, r.r * 0.71, 0]}>
              <sphereGeometry args={[0.03, 10, 10]} />
              <meshBasicMaterial color="#2563ff" />
            </mesh>
          </group>
        </group>
      ))}
    </>
  )
}

/** Real project screenshots floating in orbit. */
function Previews({ reduced }: { reduced: boolean }) {
  const items = useMemo(
    () =>
      projects.flatMap((p) => p.gallery.slice(0, 2)).map((img, i, arr) => ({
        src: img.src,
        angle: (i / arr.length) * Math.PI * 2,
        y: (i % 2 ? 0.9 : -0.8) + (i - arr.length / 2) * 0.1,
        r: 3.3 + (i % 2) * 0.5,
      })),
    [],
  )
  const textures = useMemo(() => {
    const loader = new THREE.TextureLoader()
    return items.map((it) => {
      const t = loader.load(it.src)
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 4
      return t
    })
  }, [items])
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const spin = useRef(0)

  useFrame((state, dt) => {
    if (!reduced) spin.current += dt * 0.06
    refs.current.forEach((m, i) => {
      if (!m) return
      const it = items[i]
      const a = it.angle + spin.current
      m.position.set(Math.cos(a) * it.r, it.y + Math.sin(state.clock.elapsedTime * 0.6 + i) * (reduced ? 0 : 0.12), Math.sin(a) * it.r)
      m.lookAt(state.camera.position)
      const facing = Math.sin(a) // front when z > 0
      const mat = m.material as THREE.MeshBasicMaterial
      // fade out on the left side so previews never sit on top of the headline
      const side = THREE.MathUtils.smoothstep(Math.cos(a), -0.1, 0.5)
      mat.opacity = THREE.MathUtils.clamp(0.05 + (facing + 1) * 0.3, 0.05, 0.65) * side
      m.visible = mat.opacity > 0.01
    })
  })

  return (
    <>
      {items.map((it, i) => (
        <mesh key={it.src + i} ref={(el) => (refs.current[i] = el)}>
          <planeGeometry args={[1.15, 0.72]} />
          <meshBasicMaterial map={textures[i]} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}
