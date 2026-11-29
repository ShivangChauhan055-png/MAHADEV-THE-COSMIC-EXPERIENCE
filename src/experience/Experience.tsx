import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import CosmicEnvironment from './scene/CosmicEnvironment'
import DivinePlaceholder from './scene/DivinePlaceholder'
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
        fov: 60,
        near: 0.1,
        far: 2000,
        position: [0, 0, 15],
      }}
      dpr={[1, 2]}
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000000',
      }}
    >
      <Suspense fallback={null}>
        {/* Scene */}
        <CosmicEnvironment />
        <DivinePlaceholder />
        <CosmicDust />

        {/* Camera */}
        <CameraController />

        {/* Post-processing */}
        <CosmicFX />

        <Preload all />
      </Suspense>
    </Canvas>
  )
}
