import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// ─── Central glowing orb — divine presence placeholder ───────────────────────
function DivineOrb() {
  const orbRef  = useRef<THREE.Mesh | null>(null)
  const glowRef = useRef<THREE.Mesh | null>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const scale = 1 + Math.sin(t * 1.4) * 0.07
    if (orbRef.current)  orbRef.current.scale.setScalar(scale)
    if (glowRef.current) glowRef.current.scale.setScalar(1 + Math.sin(t * 0.9 + 1) * 0.12)
  })

  return (
    <group>
      {/* Inner core */}
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.55, 64, 64]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#d4a030"
          emissiveIntensity={12}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Soft outer glow shell */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[1.4, 32, 32]} />
        <meshBasicMaterial
          color="#c9a84c"
          transparent
          opacity={0.06}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Far ambient halo */}
      <mesh>
        <sphereGeometry args={[3.5, 24, 24]} />
        <meshBasicMaterial
          color="#6a30c0"
          transparent
          opacity={0.025}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

// ─── Three orbital energy rings (Shiva's cosmic gyroscope) ───────────────────
function OrbitalRings() {
  const r1 = useRef<THREE.Mesh | null>(null)
  const r2 = useRef<THREE.Mesh | null>(null)
  const r3 = useRef<THREE.Mesh | null>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (r1.current) {
      r1.current.rotation.z = t * 0.28
      r1.current.rotation.x = t * 0.14
    }
    if (r2.current) {
      r2.current.rotation.z = -t * 0.18
      r2.current.rotation.y =  t * 0.36
    }
    if (r3.current) {
      r3.current.rotation.x =  t * 0.12
      r3.current.rotation.z =  t * 0.32
    }
  })

  return (
    <>
      {/* Gold ring */}
      <mesh ref={r1} rotation={[Math.PI / 3.5, 0, 0]}>
        <torusGeometry args={[2.6, 0.016, 8, 128]} />
        <meshStandardMaterial
          color="#c9a84c"
          emissive="#c9a84c"
          emissiveIntensity={4}
          transparent
          opacity={0.65}
          depthWrite={false}
        />
      </mesh>

      {/* Cyan ring */}
      <mesh ref={r2} rotation={[Math.PI / 5, Math.PI / 3, 0]}>
        <torusGeometry args={[3.8, 0.012, 8, 128]} />
        <meshStandardMaterial
          color="#4fc3f7"
          emissive="#4fc3f7"
          emissiveIntensity={3}
          transparent
          opacity={0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Purple ring */}
      <mesh ref={r3} rotation={[0, Math.PI / 4, Math.PI / 6]}>
        <torusGeometry args={[5.0, 0.009, 8, 128]} />
        <meshStandardMaterial
          color="#b040e0"
          emissive="#b040e0"
          emissiveIntensity={2.5}
          transparent
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>
    </>
  )
}

// ─── Procedural Trishul silhouette (3-pronged spear) ─────────────────────────
function TrishulPlaceholder() {
  const groupRef = useRef<THREE.Group | null>(null)

  // Build geometry once
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    // Vertices for a simple Trishul outline (shaft + 3 prongs)
    // Prong heights, shaft, etc.
    return geo
  }, [])

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.3) * 0.15
      groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.5) * 0.08
    }
  })

  const shaftMat = {
    color: '#c9a84c' as const,
    emissive: '#c9a84c' as const,
    emissiveIntensity: 2.5,
    roughness: 0.1,
    metalness: 1,
  }

  return (
    <group ref={groupRef} position={[0, -4, 0]}>
      {/* Shaft */}
      <mesh position={[0, 3.5, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 7, 12]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>

      {/* Center prong (tall) */}
      <mesh position={[0, 8.6, 0]}>
        <cylinderGeometry args={[0.025, 0.065, 2.4, 10]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>
      {/* Center prong tip */}
      <mesh position={[0, 9.9, 0]}>
        <coneGeometry args={[0.045, 0.6, 10]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={8} />
      </mesh>

      {/* Left prong */}
      <mesh position={[-0.5, 8.0, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.02, 0.05, 1.8, 8]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>
      <mesh position={[-0.82, 8.9, 0]} rotation={[0, 0, -0.35]}>
        <coneGeometry args={[0.035, 0.45, 8]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={6} />
      </mesh>

      {/* Right prong */}
      <mesh position={[0.5, 8.0, 0]} rotation={[0, 0, 0.35]}>
        <cylinderGeometry args={[0.02, 0.05, 1.8, 8]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>
      <mesh position={[0.82, 8.9, 0]} rotation={[0, 0, 0.35]}>
        <coneGeometry args={[0.035, 0.45, 8]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={6} />
      </mesh>

      {/* Crescent at Trishul base */}
      <mesh position={[0, 7.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.03, 8, 32, Math.PI]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={4} />
      </mesh>
    </group>
  )
}

// ─── Orbiting Shivalinga ──────────────────────────────────────────────────────
function OrbitingShivalinga() {
  const groupRef = useRef<THREE.Group | null>(null)

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.15
    }
  })

  return (
    <group ref={groupRef}>
      <group position={[18, -3, 0]}>
        {/* Pitha (base) */}
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.6, 0.7, 0.4, 32]} />
          <meshStandardMaterial
            color="#1a0a2e"
            roughness={0.15}
            metalness={0.9}
            emissive="#2a0a4e"
            emissiveIntensity={0.8}
          />
        </mesh>
        {/* Linga */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.28, 0.35, 1.0, 32]} />
          <meshStandardMaterial
            color="#1a0a2e"
            roughness={0.1}
            metalness={0.95}
            emissive="#4a0a8e"
            emissiveIntensity={1.5}
          />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <sphereGeometry args={[0.28, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color="#1a0a2e"
            roughness={0.1}
            metalness={0.95}
            emissive="#6a0abe"
            emissiveIntensity={2}
          />
        </mesh>
      </group>
    </group>
  )
}

// ─── Main export ─────────────────────────────────────────────────────────────
export default function DivinePlaceholder() {
  return (
    <group>
      <DivineOrb />
      <OrbitalRings />
      <TrishulPlaceholder />
      <OrbitingShivalinga />
    </group>
  )
}
