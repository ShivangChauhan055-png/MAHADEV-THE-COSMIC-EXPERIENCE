import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

// ─── Celestial Aura Halo behind Mahadev ───────────────────────────────────────
function DivineAuraHalo() {
  const haloRef = useRef<THREE.Group>(null)
  const ring1Ref = useRef<THREE.Mesh>(null)
  const ring2Ref = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (haloRef.current) {
      const pulse = 1 + Math.sin(t * 1.5) * 0.04
      haloRef.current.scale.setScalar(pulse)
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.15
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.22
  })

  return (
    <group ref={haloRef} position={[0, 1.8, -0.45]}>
      {/* Radiant inner golden disc */}
      <mesh>
        <circleGeometry args={[2.2, 64]} />
        <meshBasicMaterial
          color="#c9a84c"
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Deep celestial cyan-blue outer glow */}
      <mesh position={[0, 0, -0.05]}>
        <circleGeometry args={[3.4, 64]} />
        <meshBasicMaterial
          color="#29b6f6"
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer purple sacred boundary */}
      <mesh position={[0, 0, -0.1]}>
        <circleGeometry args={[4.8, 48]} />
        <meshBasicMaterial
          color="#7c4dff"
          transparent
          opacity={0.04}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Subtle orbiting concentric mandalas */}
      <mesh ref={ring1Ref}>
        <ringGeometry args={[2.0, 2.03, 96]} />
        <meshBasicMaterial
          color="#f0d080"
          transparent
          opacity={0.45}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh ref={ring2Ref}>
        <ringGeometry args={[2.8, 2.82, 96]} />
        <meshBasicMaterial
          color="#80d8ff"
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}

// ─── Subtle pulsating Third Eye (Trinetra) divine glow ───────────────────────
function ThirdEyeGlow() {
  const lightRef = useRef<THREE.PointLight>(null)
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const intensity = 0.8 + Math.sin(t * 2.8) * 0.45
    if (lightRef.current) lightRef.current.intensity = intensity * 1.5
    if (meshRef.current) {
      const s = 1 + Math.sin(t * 2.8) * 0.25
      meshRef.current.scale.setScalar(s)
    }
  })

  return (
    <group position={[0, 2.52, 0.76]}>
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshBasicMaterial
          color="#ffe082"
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        color="#ffd54f"
        distance={2.5}
        decay={2}
        intensity={1.2}
      />
    </group>
  )
}

// ─── Glowing Crescent Moon (Chandra) in Jata ─────────────────────────────────
function CrescentMoonHighlight() {
  const moonRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (moonRef.current) {
      moonRef.current.position.y = 3.05 + Math.sin(clock.elapsedTime * 0.8) * 0.02
    }
  })

  return (
    <group ref={moonRef} position={[-0.42, 3.05, 0.38]} rotation={[0.2, 0.3, -0.4]}>
      {/* Delicate luminous crescent */}
      <mesh>
        <torusGeometry args={[0.18, 0.022, 16, 32, Math.PI * 0.85]} />
        <meshStandardMaterial
          color="#e0f7fa"
          emissive="#b2ebf2"
          emissiveIntensity={3.5}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
      <pointLight color="#e0f7fa" intensity={0.8} distance={1.8} decay={2} />
    </group>
  )
}

// ─── Trishul Standing beside Mahadev ─────────────────────────────────────────
function DedicatedTrishul() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = -3.1 + Math.sin(clock.elapsedTime * 0.6) * 0.04
    }
  })

  const shaftMat = {
    color: '#d4af37',
    emissive: '#d4af37',
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.95,
  }

  return (
    <group ref={groupRef} position={[2.6, -3.1, 0.2]} rotation={[0.02, -0.2, -0.03]}>
      {/* Shaft */}
      <mesh position={[0, 3.5, 0]}>
        <cylinderGeometry args={[0.045, 0.065, 7.2, 16]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>

      {/* Center prong */}
      <mesh position={[0, 8.4, 0]}>
        <cylinderGeometry args={[0.03, 0.06, 2.2, 12]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>
      <mesh position={[0, 9.6, 0]}>
        <coneGeometry args={[0.05, 0.7, 12]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={6.5} />
      </mesh>

      {/* Left prong */}
      <mesh position={[-0.48, 7.9, 0]} rotation={[0, 0, -0.32]}>
        <cylinderGeometry args={[0.025, 0.05, 1.7, 12]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>
      <mesh position={[-0.78, 8.75, 0]} rotation={[0, 0, -0.32]}>
        <coneGeometry args={[0.04, 0.5, 12]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={5.0} />
      </mesh>

      {/* Right prong */}
      <mesh position={[0.48, 7.9, 0]} rotation={[0, 0, 0.32]}>
        <cylinderGeometry args={[0.025, 0.05, 1.7, 12]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>
      <mesh position={[0.78, 8.75, 0]} rotation={[0, 0, 0.32]}>
        <coneGeometry args={[0.04, 0.5, 12]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={5.0} />
      </mesh>

      {/* Crescent at base */}
      <mesh position={[0, 7.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.032, 12, 32, Math.PI]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={3.5} />
      </mesh>

      {/* Point light on the trident tip */}
      <pointLight position={[0, 9.6, 0]} color="#ffd54f" intensity={2.0} distance={5} decay={2} />
    </group>
  )
}

// ─── Sacred Orbiting Shivalinga (Preserved from Phase 1) ──────────────────────
function OrbitingShivalinga() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.elapsedTime * 0.15
    }
  })

  return (
    <group ref={groupRef}>
      <group position={[18, -2, 0]}>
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
        <pointLight position={[0, 0.8, 0]} color="#ba68c8" intensity={1.8} distance={6} decay={2} />
      </group>
    </group>
  )
}

// ─── Main Shiva Character Component ──────────────────────────────────────────
export default function ShivaModel() {
  const { scene } = useGLTF('/models/shiva/shiva.glb')
  const modelRef = useRef<THREE.Group>(null)

  // Configure materials for realistic PBR rendering
  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true

        if (mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial
          mat.roughness = 0.55
          mat.metalness = 0.15
          mat.envMapIntensity = 1.3
          mat.needsUpdate = true
        }
      }
    })
  }, [scene])

  // Subtle breathing animation on Mahadev's posture
  useFrame(({ clock }) => {
    if (modelRef.current) {
      const breath = Math.sin(clock.elapsedTime * 1.2) * 0.015
      modelRef.current.position.y = breath
    }
  })

  return (
    <group position={[0, 0, 0]}>
      {/* ── Realistic 3D Mahadev Model ── */}
      <group ref={modelRef}>
        <primitive
          object={scene}
          scale={3.2}
          position={[0, 0, 0]}
          rotation={[0, 0, 0]}
        />

        {/* Third Eye & Crescent details */}
        <ThirdEyeGlow />
        <CrescentMoonHighlight />
      </group>

      {/* ── Divine Celestial Aura Halo ── */}
      <DivineAuraHalo />

      {/* ── Preserved Sacred Trishul ── */}
      <DedicatedTrishul />

      {/* ── Preserved Sacred Orbiting Shivalinga ── */}
      <OrbitingShivalinga />

      {/* ── Hero Character Lighting ── */}
      {/* Face/Chest Key Light */}
      <pointLight
        position={[0, 2.5, 3.2]}
        color="#fff4e0"
        intensity={3.2}
        distance={12}
        decay={2}
      />

      {/* Cool Celestial Blue Rim Light from Behind */}
      <directionalLight
        position={[0, 6, -5]}
        color="#81d4fa"
        intensity={2.8}
      />

      {/* Golden Aura Fill Light */}
      <pointLight
        position={[0, 1.8, -0.6]}
        color="#ffd54f"
        intensity={3.0}
        distance={8}
        decay={2}
      />
    </group>
  )
}

// Preload the model
useGLTF.preload('/models/shiva/shiva.glb')
