import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import CosmicEnvironment from './scene/CosmicEnvironment'
import KailashEnvironment from './scene/KailashEnvironment'
import ShivaModel from './scene/ShivaModel'
import CosmicDust from './particles/CosmicDust'
import CosmicFX from './postprocessing/CosmicFX'
import CameraController from './camera/CameraController'

export default function Experience() {
  return (
    <Canvas
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
      }}
      camera={{
        fov: 55,
        near: 0.1,
        far: 2000,
        position: [0, 8, 30],
      }}
      dpr={[1, 2]}
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000000',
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
