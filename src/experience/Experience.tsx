import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import CosmicEnvironment from './scene/CosmicEnvironment'
import KailashEnvironment from './scene/KailashEnvironment'
import ShivaModel from './scene/ShivaModel'
import CosmicDust from './particles/CosmicDust'
import CosmicFX from './postprocessing/CosmicFX'
import CameraController from './camera/CameraController'

export default function Experience() {
  // Mobile-adaptive DPR: cap at 1.5 on mobile/touch to eliminate GPU thermal throttling, [1, 2] on desktop
  const dpr = useMemo<[number, number]>(() => {
    if (typeof window === 'undefined') return [1, 2]
    const isMobile = window.innerWidth < 768 || 'ontouchstart' in window || navigator.maxTouchPoints > 0
    return isMobile ? [1, 1.5] : [1, 2]
  }, [])

  return (
    <Canvas
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
        depth: true,
      }}
      camera={{
        fov: 55,
        near: 0.1,
        far: 2000,
        position: [0, 8, 30],
      }}
      dpr={dpr}
      performance={{ min: 0.6 }}
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000000',
        touchAction: 'none',
      }}
    >
      <Suspense fallback={null}>
        {/* Cosmic & Himalayan Environment */}
        <CosmicEnvironment />
        <KailashEnvironment />

        {/* Central Hero Character & Divine Attributes */}
        <ShivaModel />

        {/* Dynamic Celestial Particles */}
        <CosmicDust />

        {/* Camera with 5 Presets & Smooth GSAP Controls */}
        <CameraController />

        {/* Cinematic Post-Processing */}
        <CosmicFX />

        <Preload all />
      </Suspense>
    </Canvas>
  )
}
