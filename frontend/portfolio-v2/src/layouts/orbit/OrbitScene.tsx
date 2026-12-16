import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/*
 * Orbit hero scene: an iridescent core (the platform) with eleven glowing nodes (the microservices)
 * circling it on tilted rings, inside a slow particle field. The pointer turns the system;
 * scrolling pulls the camera back. Rendering stops whenever the hero is off screen.
 */

type Props = {
  /** 0 at the top of the hero, 1 once it has scrolled away */
  progress: RefObject<number>
  active: boolean
  light: boolean
  reduced: boolean
  nodes: number
}

const RINGS = [
  { r: 2.35, tilt: [1.2, 0.2, 0], speed: 0.32 },
  { r: 2.85, tilt: [1.75, -0.5, 0.3], speed: -0.22 },
  { r: 3.35, tilt: [0.9, 0.7, -0.4], speed: 0.16 },
] as const

/** Lights the scene with a generated studio environment, so metal and clearcoat have something to reflect. */
function Environment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    return () => {
      scene.environment = null
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

function Core({ light }: { light: boolean }) {
  const mesh = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => {
    // Shared vertices, so normals are smooth instead of faceted
    const g = new THREE.IcosahedronGeometry(1.15, 20)
    g.deleteAttribute('normal')
    g.deleteAttribute('uv')
    return mergeVertices(g)
  }, [])
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo])
  const v = useMemo(() => new THREE.Vector3(), [])

  // A slow liquid wobble: each vertex is pushed out along its normal by layered waves.
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.6
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]).normalize()
      const n = Math.sin(v.x * 3 + t) * 0.5 + Math.sin(v.y * 4 - t * 1.3) * 0.35 + Math.sin(v.z * 5 + t * 0.7) * 0.25
      v.multiplyScalar(1.15 * (1 + n * 0.07))
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    if (mesh.current) mesh.current.rotation.y = t * 0.25
  })

  return (
    <mesh ref={mesh} geometry={geo}>
      <meshPhysicalMaterial
        color={light ? '#c9c2ff' : '#3a2bd9'}
        metalness={0.55}
        roughness={0.12}
        clearcoat={1}
        clearcoatRoughness={0.08}
        iridescence={1}
        iridescenceIOR={1.6}
        emissive={light ? '#6d5cff' : '#2c1a9e'}
        emissiveIntensity={light ? 0.08 : 0.35}
        envMapIntensity={1.4}
      />
    </mesh>
  )
}

function Shell({ light }: { light: boolean }) {
  const ref = useRef<THREE.LineSegments>(null)
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)), [])
  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.rotation.x += dt * 0.05
    ref.current.rotation.y -= dt * 0.08
  })
  return (
    <lineSegments ref={ref} geometry={geo}>
      <lineBasicMaterial color={light ? '#5b4bff' : '#7de9ff'} transparent opacity={light ? 0.35 : 0.22} />
    </lineSegments>
  )
}

/** Tilted rings, each carrying some of the service nodes. */
function Orbits({ light, nodes }: { light: boolean; nodes: number }) {
  const groups = useRef<(THREE.Group | null)[]>([])
  const perRing = RINGS.map((_, i) => Math.floor(nodes / RINGS.length) + (i < nodes % RINGS.length ? 1 : 0))
  const colors = light ? ['#5b4bff', '#0891b2', '#c026d3'] : ['#8f7bff', '#5ce1ff', '#ff6bd5']

  useFrame((_, dt) => {
    groups.current.forEach((g, i) => {
      if (g) g.rotation.z += dt * RINGS[i].speed
    })
  })

  return (
    <>
      {RINGS.map((ring, i) => (
        <group key={i} rotation={ring.tilt as unknown as THREE.Euler}>
          <mesh>
            <torusGeometry args={[ring.r, 0.006, 8, 160]} />
            <meshBasicMaterial color={colors[i]} transparent opacity={light ? 0.45 : 0.35} />
          </mesh>
          <group ref={(g) => void (groups.current[i] = g)}>
            {Array.from({ length: perRing[i] }, (_, k) => {
              const a = (k / perRing[i]) * Math.PI * 2 + i
              return (
                <mesh key={k} position={[Math.cos(a) * ring.r, Math.sin(a) * ring.r, 0]}>
                  <sphereGeometry args={[0.055, 16, 16]} />
                  <meshStandardMaterial color={colors[i]} emissive={colors[i]} emissiveIntensity={light ? 0.6 : 2.2} toneMapped={false} />
                </mesh>
              )
            })}
          </group>
        </group>
      ))}
    </>
  )
}

function Particles({ light }: { light: boolean }) {
  const ref = useRef<THREE.Points>(null)
  const geo = useMemo(() => {
    const count = 1600
    const p = new Float32Array(count * 3)
    // Seeded, so the field is the same on every render
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    for (let i = 0; i < count; i++) {
      const r = 4.5 + rand() * 9
      const th = rand() * Math.PI * 2
      const ph = Math.acos(2 * rand() - 1)
      p[i * 3] = r * Math.sin(ph) * Math.cos(th)
      p[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.6
      p[i * 3 + 2] = r * Math.cos(ph)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    return g
  }, [])
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.015
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        size={0.03}
        sizeAttenuation
        color={light ? '#4c3fd6' : '#c9d6ff'}
        transparent
        opacity={light ? 0.5 : 0.75}
        depthWrite={false}
        blending={light ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  )
}

/** Turns the system towards the pointer and pulls the camera back as the hero scrolls away. */
function Rig({ progress, children }: { progress: RefObject<number>; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null)
  const { size } = useThree()
  const narrow = size.width < 900

  useFrame(({ pointer, camera }, dt) => {
    const g = group.current
    if (!g) return
    const p = progress.current ?? 0
    const k = 1 - Math.exp(-dt * 3)
    g.rotation.y += (pointer.x * 0.5 - g.rotation.y) * k
    g.rotation.x += (-pointer.y * 0.3 - g.rotation.x) * k
    const baseX = narrow ? 0 : 2.3
    const baseY = narrow ? 1.9 : 0
    g.position.x += (baseX - g.position.x) * k
    g.position.y += (baseY + p * 2.2 - g.position.y) * k
    const s = (narrow ? 0.5 : 1) * (1 - p * 0.25)
    g.scale.setScalar(g.scale.x + (s - g.scale.x) * k)
    camera.position.z += (7 + p * 3 - camera.position.z) * k
    camera.position.x += (pointer.x * 0.35 - camera.position.x) * k
    camera.position.y += (pointer.y * 0.25 - camera.position.y) * k
    camera.lookAt(0, 0, 0)
  })

  return <group ref={group}>{children}</group>
}

export default function OrbitScene({ progress, active, light, reduced, nodes }: Props) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      aria-hidden
    >
      <Environment />
      <ambientLight intensity={light ? 0.9 : 0.35} />
      <directionalLight position={[4, 5, 6]} intensity={light ? 1.4 : 1.1} />
      <pointLight position={[-4, -2, 3]} color="#5ce1ff" intensity={light ? 10 : 30} distance={14} />
      <pointLight position={[4, 3, -2]} color="#ff6bd5" intensity={light ? 8 : 26} distance={14} />
      <Rig progress={progress}>
        <Core light={light} />
        <Shell light={light} />
        <Orbits light={light} nodes={nodes} />
      </Rig>
      <Particles light={light} />
    </Canvas>
  )
}
