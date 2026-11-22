import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Tier } from '../lib/env'

/** A procedural neon city the camera glides through, behind the contact section. */
export default function CityScene({ tier, active, reduced }: { tier: Tier; active: boolean; reduced: boolean }) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, tier === 'high' ? 1.5 : 1]}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [0, 3, 10], fov: 60, near: 0.1, far: 140 }}
      frameloop={active ? 'always' : 'never'}
      aria-hidden="true"
    >
      <color attach="background" args={['#030407']} />
      <City tier={tier} reduced={reduced} />
    </Canvas>
  )
}

const LENGTH = 120 // length of one city tile along z

const buildingVertex = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying float vSeed;
  attribute float aSeed;
  void main() {
    vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vPos = world.xyz;
    vLocal = position;
    vNormal = normalize(mat3(instanceMatrix) * normal);
    vSeed = aSeed;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`
const buildingFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  varying vec3 vPos;
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying float vSeed;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec3 base = vec3(0.016, 0.027, 0.06);
    // edges of the box (local coords are -0.5..0.5)
    vec3 a = abs(vLocal);
    float e1 = step(0.485, max(a.x, a.z)) * step(0.485, a.y);
    float vertEdge = step(0.485, a.x) * step(0.485, a.z);
    float edge = max(e1, vertEdge);
    // windows
    vec2 w = abs(vNormal.x) > 0.5 ? vPos.zy : vPos.xy;
    vec2 cell = floor(w * vec2(2.2, 3.0));
    vec2 f = fract(w * vec2(2.2, 3.0));
    float win = step(0.25, f.x) * step(f.x, 0.75) * step(0.3, f.y) * step(f.y, 0.7);
    float lit = step(0.72, hash(cell + vSeed * 31.0));
    float flicker = 0.75 + 0.25 * sin(uTime * (1.0 + vSeed * 3.0) + cell.x);
    float top = step(0.0, vNormal.y - 0.5);
    vec3 col = base;
    col += vec3(0.0, 0.64, 1.0) * edge * 0.9;
    col += mix(vec3(0.145, 0.388, 1.0), vec3(0.545, 0.847, 1.0), step(0.5, vSeed)) * win * lit * flicker * (1.0 - top) * 0.9;
    float depth = gl_FragCoord.z / gl_FragCoord.w;
    float fog = 1.0 - exp(-uFogDensity * uFogDensity * depth * depth);
    gl_FragColor = vec4(mix(col, uFogColor, clamp(fog, 0.0, 1.0)), 1.0);
  }
`

function City({ tier, reduced }: { tier: Tier; reduced: boolean }) {
  const { camera, scene, size } = useThree()
  const travel = useRef(0)
  const mouse = useRef({ x: 0, y: 0 })
  const count = tier === 'low' ? 160 : tier === 'mid' ? 280 : 420
  const mat = useRef<THREE.ShaderMaterial>(null)

  useEffect(() => {
    scene.fog = new THREE.FogExp2(0x030407, 0.028)
    const move = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / innerWidth) * 2 - 1
      mouse.current.y = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [scene])

  // Two identical tiles so the city can loop forever
  const tiles = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1)
    const seeds = new Float32Array(count)
    const matrices: THREE.Matrix4[] = []
    const m = new THREE.Matrix4()
    let placed = 0
    let guard = 0
    while (placed < count && guard++ < count * 10) {
      const side = Math.random() < 0.5 ? -1 : 1
      const x = side * (3.2 + Math.pow(Math.random(), 1.4) * 26)
      const z = -Math.random() * LENGTH
      const w = 1 + Math.random() * 2.6
      const d = 1 + Math.random() * 2.6
      const near = Math.abs(x) < 9
      const h = (near ? 2 : 4) + Math.pow(Math.random(), 2.2) * (near ? 10 : 26)
      m.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d))
      matrices.push(m.clone())
      seeds[placed] = Math.random()
      placed++
    }
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1))
    return { geo, matrices }
  }, [count])

  const meshA = useRef<THREE.InstancedMesh>(null)
  const meshB = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    ;[meshA.current, meshB.current].forEach((mesh) => {
      if (!mesh) return
      tiles.matrices.forEach((mm, i) => mesh.setMatrixAt(i, mm))
      mesh.instanceMatrix.needsUpdate = true
    })
  }, [tiles])

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uFogColor: { value: new THREE.Color('#030407') }, uFogDensity: { value: 0.028 } }),
    [],
  )

  // floating particles
  const dust = useMemo(() => {
    const n = tier === 'low' ? 300 : 900
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40
      pos[i * 3 + 1] = Math.random() * 18
      pos[i * 3 + 2] = -Math.random() * LENGTH
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [tier])

  const narrow = size.width < 768

  useFrame((state, dt) => {
    if (!reduced) travel.current = (travel.current + dt * 4.5) % LENGTH
    if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime
    const z = -travel.current
    camera.position.set(mouse.current.x * 1.2, (narrow ? 4 : 3) - mouse.current.y * 0.6, 10 + z)
    camera.lookAt(mouse.current.x * 2, 4.5, z - 30)
  })

  return (
    <>
      {[0, -LENGTH].map((offset, i) => (
        <group key={offset} position={[0, 0, offset]}>
          <instancedMesh ref={i === 0 ? meshA : meshB} args={[tiles.geo, undefined, tiles.matrices.length]} frustumCulled={false}>
            <shaderMaterial ref={i === 0 ? mat : undefined} vertexShader={buildingVertex} fragmentShader={buildingFragment} uniforms={uniforms} />
          </instancedMesh>
          <points geometry={dust}>
            <pointsMaterial color="#8bd8ff" size={0.06} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
          </points>
        </group>
      ))}
      {/* ground grid + road glow */}
      <gridHelper args={[400, 160, '#2563ff', '#0b1224']} position={[0, 0.01, -60]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -60]}>
        <planeGeometry args={[2.4, 400]} />
        <meshBasicMaterial color="#00a3ff" transparent opacity={0.08} />
      </mesh>
      {/* horizon glow */}
      <mesh position={[0, 10, -130]}>
        <planeGeometry args={[260, 40]} />
        <meshBasicMaterial color="#2563ff" transparent opacity={0.12} fog={false} />
      </mesh>
    </>
  )
}
