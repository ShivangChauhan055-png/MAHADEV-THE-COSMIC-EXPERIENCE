import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useCosmicStore } from '../../store/useCosmicStore'

// Helper for managing pointer cursor cleanly across unmounts
function setCursor(pointer: boolean) {
  document.body.style.cursor = pointer ? 'pointer' : 'auto'
}

// ─── Celestial Aura Halo behind Mahadev ───────────────────────────────────────
function DivineAuraHalo() {
  const isMeditationMode = useCosmicStore((s) => s.isMeditationMode)
  const haloRef = useRef<THREE.Group>(null)
  const ring1Ref = useRef<THREE.Mesh>(null)
  const ring2Ref = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (haloRef.current) {
      // In meditation mode, breathe with slow 10s yogic pranayama rhythm
      const pulseSpeed = isMeditationMode ? 0.63 : 1.5
      const pulseAmp = isMeditationMode ? 0.07 : 0.04
      const pulse = 1 + Math.sin(t * pulseSpeed) * pulseAmp
      haloRef.current.scale.setScalar(pulse)
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * (isMeditationMode ? 0.06 : 0.15)
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * (isMeditationMode ? 0.09 : 0.22)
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

// ─── 1. Interactive Trinetra (Third Eye) ─────────────────────────────────────
function InteractiveTrinetra() {
  const [hovered, setHovered] = useState(false)
  const activeElement = useCosmicStore((s) => s.activeElement)
  const selectElement = useCosmicStore((s) => s.selectElement)
  const isSelected = activeElement === 'trinetra'

  const lightRef = useRef<THREE.PointLight>(null)
  const coreRef = useRef<THREE.Mesh>(null)
  const pulseRingRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    return () => setCursor(false)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const basePulse = 0.8 + Math.sin(t * 2.8) * 0.45
    const highlightBoost = isSelected ? 2.5 : hovered ? 1.6 : 1.0

    if (lightRef.current) {
      lightRef.current.intensity = basePulse * highlightBoost * 1.5
    }
    if (coreRef.current) {
      const s = (1 + Math.sin(t * 2.8) * 0.25) * (isSelected ? 1.4 : hovered ? 1.2 : 1.0)
      coreRef.current.scale.setScalar(s)
    }
    if (pulseRingRef.current) {
      const ringScale = isSelected
        ? 1.0 + Math.sin(t * 4.0) * 0.35
        : hovered
        ? 1.0 + Math.sin(t * 3.0) * 0.2
        : 0.0
      pulseRingRef.current.scale.setScalar(ringScale)
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = isSelected ? 0.65 : hovered ? 0.4 : 0.0
    }
  })

  return (
    <group position={[0, 2.52, 0.76]}>
      {/* Visual glowing third-eye core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshBasicMaterial
          color={isSelected ? '#fff176' : hovered ? '#ffe082' : '#ffd54f'}
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Reactive spiritual pulse ring */}
      <mesh ref={pulseRingRef} rotation={[0, 0, 0]}>
        <ringGeometry args={[0.08, 0.13, 32]} />
        <meshBasicMaterial
          color="#ffe082"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Localized radiant point light */}
      <pointLight
        ref={lightRef}
        color={isSelected ? '#fff59d' : '#ffd54f'}
        distance={2.5}
        decay={2}
        intensity={1.2}
      />

      {/* Dedicated lightweight interaction hitbox */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          setCursor(true)
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          setHovered(false)
          setCursor(false)
        }}
        onClick={(e) => {
          e.stopPropagation()
          selectElement('trinetra')
        }}
      >
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

// ─── 2. Interactive Chandra (Crescent Moon) ──────────────────────────────────
function InteractiveChandra() {
  const [hovered, setHovered] = useState(false)
  const activeElement = useCosmicStore((s) => s.activeElement)
  const selectElement = useCosmicStore((s) => s.selectElement)
  const isSelected = activeElement === 'chandra'

  const moonRef = useRef<THREE.Group>(null)
  const moonMeshRef = useRef<THREE.Mesh>(null)
  const lightRef = useRef<THREE.PointLight>(null)

  useEffect(() => {
    return () => setCursor(false)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (moonRef.current) {
      moonRef.current.position.y = 3.05 + Math.sin(t * 0.8) * 0.02
    }
    if (moonMeshRef.current) {
      const mat = moonMeshRef.current.material as THREE.MeshStandardMaterial
      const boost = isSelected ? 6.5 : hovered ? 4.8 : 3.5
      mat.emissiveIntensity = boost + Math.sin(t * 2.0) * (isSelected ? 1.0 : 0.3)
    }
    if (lightRef.current) {
      lightRef.current.intensity = isSelected ? 1.8 : hovered ? 1.2 : 0.8
    }
  })

  return (
    <group ref={moonRef} position={[-0.42, 3.05, 0.38]} rotation={[0.2, 0.3, -0.4]}>
      {/* Luminous crescent moon geometry */}
      <mesh ref={moonMeshRef}>
        <torusGeometry args={[0.18, 0.022, 16, 32, Math.PI * 0.85]} />
        <meshStandardMaterial
          color="#e0f7fa"
          emissive={isSelected ? '#e0f7fa' : '#b2ebf2'}
          emissiveIntensity={3.5}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Subtle silver-blue moonlight point light */}
      <pointLight ref={lightRef} color="#e0f7fa" intensity={0.8} distance={2.2} decay={2} />

      {/* Dedicated lightweight interaction hitbox */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          setCursor(true)
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          setHovered(false)
          setCursor(false)
        }}
        onClick={(e) => {
          e.stopPropagation()
          selectElement('chandra')
        }}
      >
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

// ─── 3. Interactive Vasuki (Sacred Serpent around Neck) ───────────────────────
function InteractiveVasuki() {
  const [hovered, setHovered] = useState(false)
  const activeElement = useCosmicStore((s) => s.activeElement)
  const selectElement = useCosmicStore((s) => s.selectElement)
  const isSelected = activeElement === 'vasuki'

  const auraRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    return () => setCursor(false)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (auraRef.current) {
      const s = 1.0 + Math.sin(t * 1.8) * 0.06
      auraRef.current.scale.setScalar(s)
      const mat = auraRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = isSelected ? 0.35 : hovered ? 0.22 : 0.08
    }
  })

  return (
    <group position={[0, 1.85, 0.62]}>
      {/* Subtle mystical emerald-gold serpent aura ring */}
      <mesh ref={auraRef} rotation={[Math.PI / 2.1, 0, 0]}>
        <torusGeometry args={[0.42, 0.045, 12, 36]} />
        <meshBasicMaterial
          color={isSelected ? '#a7ffeb' : hovered ? '#80cbc4' : '#4db6ac'}
          transparent
          opacity={0.08}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Dedicated lightweight interaction hitbox */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          setCursor(true)
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          setHovered(false)
          setCursor(false)
        }}
        onClick={(e) => {
          e.stopPropagation()
          selectElement('vasuki')
        }}
      >
        <cylinderGeometry args={[0.5, 0.5, 0.38, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

// ─── 4. Interactive Trishul ──────────────────────────────────────────────────
function DedicatedTrishul() {
  const [hovered, setHovered] = useState(false)
  const activeElement = useCosmicStore((s) => s.activeElement)
  const selectElement = useCosmicStore((s) => s.selectElement)
  const isSelected = activeElement === 'trishul'

  const groupRef = useRef<THREE.Group>(null)
  const tipLightRef = useRef<THREE.PointLight>(null)
  const energyPulseRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    return () => setCursor(false)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.position.y = -3.1 + Math.sin(t * 0.6) * 0.04
    }
    if (tipLightRef.current) {
      tipLightRef.current.intensity = isSelected ? 4.5 : hovered ? 3.0 : 2.0
    }
    if (energyPulseRef.current) {
      const pulseActive = isSelected || hovered
      if (pulseActive) {
        // Vertical energy cycle along trident prongs
        const cycle = (t * 1.5) % 1.0
        energyPulseRef.current.position.y = 7.0 + cycle * 2.8
        const mat = energyPulseRef.current.material as THREE.MeshBasicMaterial
        mat.opacity = (1.0 - cycle) * (isSelected ? 0.75 : 0.45)
      } else {
        const mat = energyPulseRef.current.material as THREE.MeshBasicMaterial
        mat.opacity = 0
      }
    }
  })

  const shaftMat = {
    color: '#d4af37',
    emissive: isSelected ? '#ffd54f' : '#d4af37',
    emissiveIntensity: isSelected ? 3.8 : hovered ? 2.8 : 2.2,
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
        <meshStandardMaterial {...shaftMat} emissiveIntensity={isSelected ? 8.5 : 6.5} />
      </mesh>

      {/* Left prong */}
      <mesh position={[-0.48, 7.9, 0]} rotation={[0, 0, -0.32]}>
        <cylinderGeometry args={[0.025, 0.05, 1.7, 12]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>
      <mesh position={[-0.78, 8.75, 0]} rotation={[0, 0, -0.32]}>
        <coneGeometry args={[0.04, 0.5, 12]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={isSelected ? 7.0 : 5.0} />
      </mesh>

      {/* Right prong */}
      <mesh position={[0.48, 7.9, 0]} rotation={[0, 0, 0.32]}>
        <cylinderGeometry args={[0.025, 0.05, 1.7, 12]} />
        <meshStandardMaterial {...shaftMat} />
      </mesh>
      <mesh position={[0.78, 8.75, 0]} rotation={[0, 0, 0.32]}>
        <coneGeometry args={[0.04, 0.5, 12]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={isSelected ? 7.0 : 5.0} />
      </mesh>

      {/* Crescent at base */}
      <mesh position={[0, 7.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.032, 12, 32, Math.PI]} />
        <meshStandardMaterial {...shaftMat} emissiveIntensity={isSelected ? 5.0 : 3.5} />
      </mesh>

      {/* Subtle Golden Energy Pulse Ring */}
      <mesh ref={energyPulseRef} position={[0, 8.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.65, 0.035, 12, 32]} />
        <meshBasicMaterial
          color="#ffd54f"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Point light on the trident tip */}
      <pointLight
        ref={tipLightRef}
        position={[0, 9.6, 0]}
        color="#ffd54f"
        intensity={2.0}
        distance={6}
        decay={2}
      />

      {/* Dedicated lightweight interaction hitbox (covers prongs & upper shaft) */}
      <mesh
        position={[0, 7.6, 0]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          setCursor(true)
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          setHovered(false)
          setCursor(false)
        }}
        onClick={(e) => {
          e.stopPropagation()
          selectElement('trishul')
        }}
      >
        <cylinderGeometry args={[1.0, 0.8, 4.8, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

// ─── 5. Interactive Sacred Orbiting Shivalinga ────────────────────────────────
function OrbitingShivalinga() {
  const [hovered, setHovered] = useState(false)
  const activeElement = useCosmicStore((s) => s.activeElement)
  const selectElement = useCosmicStore((s) => s.selectElement)
  const isSelected = activeElement === 'linga'

  const groupRef = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const ripple1Ref = useRef<THREE.Mesh>(null)
  const ripple2Ref = useRef<THREE.Mesh>(null)

  useEffect(() => {
    return () => setCursor(false)
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.15
    }
    if (lightRef.current) {
      lightRef.current.intensity = isSelected ? 2.2 : hovered ? 1.5 : 0.8
    }

    // Concentric vibrational energy ripples around Pitha base
    const rippleActive = isSelected || hovered
    if (ripple1Ref.current && ripple2Ref.current) {
      const r1Mat = ripple1Ref.current.material as THREE.MeshBasicMaterial
      const r2Mat = ripple2Ref.current.material as THREE.MeshBasicMaterial

      if (rippleActive) {
        const cycle1 = (t * 0.8) % 1.0
        const cycle2 = (t * 0.8 + 0.5) % 1.0

        ripple1Ref.current.scale.setScalar(0.7 + cycle1 * 1.5)
        ripple2Ref.current.scale.setScalar(0.7 + cycle2 * 1.5)

        r1Mat.opacity = (1.0 - cycle1) * (isSelected ? 0.7 : 0.4)
        r2Mat.opacity = (1.0 - cycle2) * (isSelected ? 0.7 : 0.4)
      } else {
        r1Mat.opacity = 0
        r2Mat.opacity = 0
      }
    }
  })

  return (
    <group ref={groupRef} name="shivalinga-orbit-pivot">
      <group name="orbiting-shivalinga" position={[18, -2, 0]}>
        {/* Pitha (base pedestal) */}
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.6, 0.7, 0.4, 32]} />
          <meshStandardMaterial
            color="#1c1d20"
            roughness={0.42}
            metalness={0.06}
            envMapIntensity={0.12}
            emissive={isSelected ? '#2e2410' : hovered ? '#1e1708' : '#08080a'}
            emissiveIntensity={isSelected ? 0.35 : hovered ? 0.2 : 0.05}
          />
        </mesh>

        {/* Pitha upper rim lip */}
        <mesh position={[0, -0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.61, 0.03, 16, 48]} />
          <meshStandardMaterial
            color="#191a1d"
            roughness={0.35}
            metalness={0.08}
            envMapIntensity={0.15}
            emissive={isSelected ? '#2e2410' : hovered ? '#1e1708' : '#08080a'}
            emissiveIntensity={isSelected ? 0.35 : hovered ? 0.2 : 0.05}
          />
        </mesh>

        {/* Linga shaft (Krishna Shila / polished black stone) */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.28, 0.35, 1.0, 32]} />
          <meshStandardMaterial
            color="#161719"
            roughness={0.24}
            metalness={0.08}
            envMapIntensity={0.15}
            emissive={isSelected ? '#352912' : hovered ? '#221a08' : '#08080a'}
            emissiveIntensity={isSelected ? 0.35 : hovered ? 0.2 : 0.05}
          />
        </mesh>

        {/* Linga rounded crown */}
        <mesh position={[0, 0.65, 0]}>
          <sphereGeometry args={[0.28, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color="#161719"
            roughness={0.22}
            metalness={0.08}
            envMapIntensity={0.15}
            emissive={isSelected ? '#3d2f14' : hovered ? '#261c0a' : '#08080a'}
            emissiveIntensity={isSelected ? 0.4 : hovered ? 0.22 : 0.05}
          />
        </mesh>

        {/* Sacred Tripundra markings (Three holy ash lines on Linga front) */}
        <group position={[0, 0.2, 0.31]}>
          {[-0.04, 0, 0.04].map((yOffset, i) => (
            <mesh key={i} position={[0, yOffset, 0]}>
              <boxGeometry args={[0.18, 0.014, 0.01]} />
              <meshStandardMaterial
                color="#ede8dd"
                roughness={0.6}
                metalness={0.02}
                emissive="#f5f0e6"
                emissiveIntensity={isSelected ? 0.3 : 0.15}
              />
            </mesh>
          ))}
          {/* Central sacred Kumkum Bindu */}
          <mesh position={[0, 0, 0.007]}>
            <circleGeometry args={[0.016, 16]} />
            <meshStandardMaterial
              color="#b71c1c"
              roughness={0.5}
              emissive="#c62828"
              emissiveIntensity={0.4}
            />
          </mesh>
        </group>

        {/* Concentric vibrational energy ripples around Pitha */}
        <mesh ref={ripple1Ref} position={[0, -0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.76, 48]} />
          <meshBasicMaterial
            color="#d4af37"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh ref={ripple2Ref} position={[0, -0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.76, 48]} />
          <meshBasicMaterial
            color="#f0d886"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Sacred warm golden Jyoti aura point light */}
        <pointLight
          ref={lightRef}
          position={[0, 0.75, 0]}
          color="#ffe4b5"
          intensity={1.0}
          distance={6}
          decay={2}
        />

        {/* Dedicated lightweight interaction hitbox */}
        <mesh
          position={[0, 0.1, 0]}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(true)
            setCursor(true)
          }}
          onPointerOut={(e) => {
            e.stopPropagation()
            setHovered(false)
            setCursor(false)
          }}
          onClick={(e) => {
            e.stopPropagation()
            selectElement('linga')
          }}
        >
          <cylinderGeometry args={[1.1, 1.1, 2.2, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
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

        {/* 1. Interactive Trinetra */}
        <InteractiveTrinetra />

        {/* 2. Interactive Chandra */}
        <InteractiveChandra />

        {/* 3. Interactive Vasuki */}
        <InteractiveVasuki />
      </group>

      {/* ── Divine Celestial Aura Halo ── */}
      <DivineAuraHalo />

      {/* ── 4. Interactive Trishul ── */}
      <DedicatedTrishul />

      {/* ── 5. Interactive Orbiting Shivalinga ── */}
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
