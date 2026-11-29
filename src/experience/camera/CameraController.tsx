import { useEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import gsap from 'gsap'
import * as THREE from 'three'
import { useCosmicStore, CameraPreset } from '../../store/useCosmicStore'

const PRESET_CONFIGS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  cosmic: {
    pos: [0, 8, 26],
    target: [0, 1.5, 0],
  },
  fullBody: {
    pos: [0, 1.8, 9.2],
    target: [0, 1.2, 0],
  },
  face: {
    pos: [0, 2.7, 3.8],
    target: [0, 2.6, 0],
  },
  trishul: {
    pos: [2.8, 2.8, 5.2],
    target: [2.6, 2.5, 0],
  },
  linga: {
    pos: [18, -1, 7.5],
    target: [18, -2, 0],
  },
}

export default function CameraController() {
  const { camera } = useThree()
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const isLoaded = useCosmicStore((s) => s.isLoaded)
  const cameraPreset = useCosmicStore((s) => s.cameraPreset)
  const autoRotate = useCosmicStore((s) => s.autoRotate)
  const hasRevealed = useRef(false)
  const isTransitioning = useRef(false)

  // Initial pre-load camera position high in deep space
  useEffect(() => {
    if (!hasRevealed.current) {
      camera.position.set(0, 18, 45)
      camera.lookAt(0, 2, 0)
    }
  }, [camera])

  // Cinematic reveal animation when isLoaded becomes true
  useEffect(() => {
    if (isLoaded && !hasRevealed.current) {
      hasRevealed.current = true
      isTransitioning.current = true

      if (controlsRef.current) {
        controlsRef.current.enabled = false
      }

      const targetPos = PRESET_CONFIGS.fullBody.pos
      const lookTarget = PRESET_CONFIGS.fullBody.target

      const lookObj = {
        x: 0,
        y: 6,
        z: 0,
      }

      gsap.timeline({
        onComplete: () => {
          isTransitioning.current = false
          if (controlsRef.current) {
            controlsRef.current.enabled = true
            controlsRef.current.target.set(lookTarget[0], lookTarget[1], lookTarget[2])
            controlsRef.current.update()
          }
        },
      })
      .to(camera.position, {
        x: targetPos[0],
        y: targetPos[1],
        z: targetPos[2],
        duration: 3.0,
        ease: 'power3.out',
      })
      .to(
        lookObj,
        {
          x: lookTarget[0],
          y: lookTarget[1],
          z: lookTarget[2],
          duration: 3.0,
          ease: 'power3.out',
          onUpdate: () => {
            if (isTransitioning.current) {
              camera.lookAt(lookObj.x, lookObj.y, lookObj.z)
            }
          },
        },
        '<'
      )
    }
  }, [isLoaded, camera])

  // Handle preset viewpoint transitions
  useEffect(() => {
    if (!hasRevealed.current || isTransitioning.current) return

    const config = PRESET_CONFIGS[cameraPreset]
    if (!config || !controlsRef.current) return

    isTransitioning.current = true
    controlsRef.current.enabled = false

    const currentTarget = controlsRef.current.target.clone()
    const targetLook = new THREE.Vector3(...config.target)

    gsap.timeline({
      onComplete: () => {
        isTransitioning.current = false
        if (controlsRef.current) {
          controlsRef.current.enabled = true
          controlsRef.current.target.copy(targetLook)
          controlsRef.current.update()
        }
      },
    })
    .to(camera.position, {
      x: config.pos[0],
      y: config.pos[1],
      z: config.pos[2],
      duration: 1.8,
      ease: 'power2.inOut',
    })
    .to(
      currentTarget,
      {
        x: targetLook.x,
        y: targetLook.y,
        z: targetLook.z,
        duration: 1.8,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (controlsRef.current) {
            controlsRef.current.target.copy(currentTarget)
            camera.lookAt(currentTarget)
          }
        },
      },
      '<'
    )
  }, [cameraPreset, camera])

  // Subtle ambient drift when not actively interacting
  useFrame(({ clock }) => {
    if (!isLoaded && !hasRevealed.current) {
      // Gentle floating before loading screen fades
      const t = clock.elapsedTime
      camera.position.x = Math.sin(t * 0.1) * 3
      camera.position.y = 18 + Math.cos(t * 0.08) * 1.5
      camera.lookAt(0, 2, 0)
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={isLoaded}
      enableDamping
      dampingFactor={0.06}
      minDistance={2.5}
      maxDistance={70}
      maxPolarAngle={Math.PI * 0.84}
      minPolarAngle={Math.PI * 0.12}
      autoRotate={isLoaded && autoRotate && !isTransitioning.current}
      autoRotateSpeed={0.35}
      makeDefault
    />
  )
}
