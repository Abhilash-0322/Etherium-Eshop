import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import { Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'

function Particles() {
  const ref = useRef<THREE.Points>(null!)
  const geo = useMemo(() => {
    const count = 900
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 3.5 + Math.random() * 5
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i*3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta) * 0.7
      pos[i*3+2] = r * Math.cos(phi) - 2
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])
  useFrame((state, delta) => { ref.current.rotation.y += delta * 0.03; ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.08 })
  return <points ref={ref} geometry={geo}><pointsMaterial size={0.035} color="#c8f542" transparent opacity={0.75} sizeAttenuation depthWrite={false} /></points>
}

function Sculpture() {
  const group = useRef<THREE.Group>(null!)
  const ring1 = useRef<THREE.Mesh>(null!)
  const ring2 = useRef<THREE.Mesh>(null!)
  const { pointer } = useThree()
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.5)
    group.current.rotation.y += delta * 0.35
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, pointer.y * 0.35 + scroll * 0.5, 0.06)
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -pointer.x * 0.2, 0.06)
    group.current.position.y = Math.sin(t * 0.7) * 0.18 + scroll * -0.4
    ring1.current.rotation.x += delta * 0.7; ring1.current.rotation.y += delta * 0.4
    ring2.current.rotation.y -= delta * 0.55; ring2.current.rotation.z += delta * 0.3
  })
  return (
    <group ref={group} position={[1.1, 0, 0]} scale={0.92}>
      <Float speed={2.2} rotationIntensity={0.6} floatIntensity={1.1}>
        <mesh>
          <torusKnotGeometry args={[1.05, 0.31, 220, 36]} />
          <meshPhysicalMaterial color="#7c3aed" metalness={0.9} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} iridescence={1} iridescenceIOR={1.3} />
        </mesh>
      </Float>
      <mesh ref={ring1} position={[0, 0, 0]}>
        <torusGeometry args={[1.85, 0.028, 16, 160]} />
        <meshBasicMaterial color="#c8f542" />
      </mesh>
      <mesh ref={ring2} position={[0, 0, 0]} rotation={[Math.PI / 2.4, 0.4, 0]}>
        <torusGeometry args={[2.15, 0.018, 16, 160]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshBasicMaterial color="#f472b6" wireframe transparent opacity={0.55} />
      </mesh>
      <mesh position={[2.2, 1.5, -0.5]}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#22d3ee" metalness={1} roughness={0.1} emissive="#0891b2" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-2.3, -1.3, -0.6]}>
        <tetrahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial color="#c8f542" metalness={1} roughness={0.15} emissive="#84cc16" emissiveIntensity={0.7} />
      </mesh>
    </group>
  )
}

export default function Scene3D() {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 8], fov: 45 }} gl={{ antialias: true, alpha: true }} className="!absolute !inset-0">
      <Suspense fallback={null}>
        <ambientLight intensity={0.5} />
        <pointLight position={[6, 4, 4]} intensity={60} color="#a78bfa" />
        <pointLight position={[-6, -3, 3]} intensity={40} color="#22d3ee" />
        <pointLight position={[0, 4, -4]} intensity={25} color="#f472b6" />
        <directionalLight position={[2, 6, 4]} intensity={1.2} />
        <Sculpture />
        <Particles />
        <Sparkles count={140} scale={[12, 7, 4]} size={3} speed={0.35} color="#c8f542" opacity={0.7} />
        <Sparkles count={90} scale={[12, 7, 4]} size={2} speed={0.25} color="#a78bfa" opacity={0.6} />
      </Suspense>
      <Bloom intensity={0.9} luminanceThreshold={0.35} luminanceSmoothing={0.8} mipmapBlur />
      <Vignette eskil={false} offset={0.25} darkness={0.72} />
    </Canvas>
  )
}
