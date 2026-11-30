import { useEffect, useRef, useCallback } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import gsap from 'gsap'
import * as THREE from 'three'
import { useCosmicStore, CameraPreset } from '../../store/useCosmicStore'
import { DIVINE_ELEMENTS } from '../../data/divineElements'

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
    // Frames the complete golden trident including all three prongs and upper shaft
    pos: [2.8, 4.8, 4.8],
    target: [2.6, 4.8, 0.2],
  },
  linga: {
    // Default fallback coordinates; dynamically recalculated based on live orbital phase
    pos: [18, -1, 7.5],
    target: [18, -2, 0],
  },
}

export default function CameraController() {
  const { camera, scene, clock } = useThree()
  const controlsRef = useRef<OrbitControlsImpl>(null)

  const isLoaded = useCosmicStore((s) => s.isLoaded)
  const cameraPreset = useCosmicStore((s) => s.cameraPreset)
  const autoRotate = useCosmicStore((s) => s.autoRotate)
  const activeElement = useCosmicStore((s) => s.activeElement)
  const focusElementNonce = useCosmicStore((s) => s.focusElementNonce)
  const cameraResetNonce = useCosmicStore((s) => s.cameraResetNonce)
  const isMeditationMode = useCosmicStore((s) => s.isMeditationMode)

  const hasRevealed = useRef(false)
  const isTransitioning = useRef(false)
  const activeTimeline = useRef<gsap.core.Timeline | null>(null)

  // Track state for clean transition triggers
  const prevPresetRef = useRef(cameraPreset)
  const prevFocusNonceRef = useRef(focusElementNonce)
  const prevResetNonceRef = useRef(cameraResetNonce)
  const prevMeditationRef = useRef(isMeditationMode)

  // Saved user camera state before entering Meditation Mode
  const savedCameraState = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null)
  const isMeditationActive = useRef(false)

  // Initial pre-load camera position high in deep space
  useEffect(() => {
    if (!hasRevealed.current) {
      camera.position.set(0, 18, 45)
      camera.lookAt(0, 2, 0)
    }
    return () => {
      if (activeTimeline.current) {
        activeTimeline.current.kill()
        activeTimeline.current = null
      }
    }
  }, [camera])

  // Helper to dynamically calculate current and projected world coordinates of Orbiting Shivalinga
  const getShivalingaTargetAndFocus = useCallback(() => {
    const pivot = scene.getObjectByName('shivalinga-orbit-pivot')
    const duration = 1.8
    // Shivalinga orbits at 0.15 rad/s; project arrival angle at t + duration
    const currentAngle = pivot ? pivot.rotation.y : clock.elapsedTime * 0.15
    const futureAngle = currentAngle + duration * 0.15

    const target = new THREE.Vector3(18, -2, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), futureAngle)
    const focus = new THREE.Vector3(18, -1, 7.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), futureAngle)

    return { target, focus, duration }
  }, [scene, clock])

  // Core camera transition executor with active tween cancellation
  const animateCameraTo = useCallback(
    (
      targetPos: THREE.Vector3 | [number, number, number],
      targetLook: THREE.Vector3 | [number, number, number],
      duration = 1.8,
      easing = 'power2.inOut',
      onCompleteCallback?: () => void
    ) => {
      if (!controlsRef.current) return

      // Cancel and kill any active running camera tween to prevent fighting / jitter
      if (activeTimeline.current) {
        activeTimeline.current.kill()
        activeTimeline.current = null
      }

      isTransitioning.current = true
      controlsRef.current.enabled = false

      const destPos = Array.isArray(targetPos) ? new THREE.Vector3(...targetPos) : targetPos
      const destLook = Array.isArray(targetLook) ? new THREE.Vector3(...targetLook) : targetLook
      const currentTarget = controlsRef.current.target.clone()

      const tl = gsap.timeline({
        onComplete: () => {
          isTransitioning.current = false
          activeTimeline.current = null
          if (controlsRef.current) {
            // Only re-enable OrbitControls if not in meditation mode
            if (!isMeditationMode) {
              controlsRef.current.enabled = true
            }
            controlsRef.current.target.copy(destLook)
            controlsRef.current.update()
          }
          onCompleteCallback?.()
        },
      })

      tl.to(camera.position, {
        x: destPos.x,
        y: destPos.y,
        z: destPos.z,
        duration,
        ease: easing,
      }).to(
        currentTarget,
        {
          x: destLook.x,
          y: destLook.y,
          z: destLook.z,
          duration,
          ease: easing,
          onUpdate: () => {
            if (controlsRef.current) {
              controlsRef.current.target.copy(currentTarget)
              camera.lookAt(currentTarget)
            }
          },
        },
        '<'
      )

      activeTimeline.current = tl
    },
    [camera, isMeditationMode]
  )

  // 1. Cinematic reveal animation when isLoaded becomes true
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

      const tl = gsap.timeline({
        onComplete: () => {
          isTransitioning.current = false
          activeTimeline.current = null
          if (controlsRef.current) {
            controlsRef.current.enabled = true
            controlsRef.current.target.set(lookTarget[0], lookTarget[1], lookTarget[2])
            controlsRef.current.update()
          }
        },
      })

      tl.to(camera.position, {
        x: targetPos[0],
        y: targetPos[1],
        z: targetPos[2],
        duration: 3.0,
        ease: 'power3.out',
      }).to(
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

      activeTimeline.current = tl
    }
  }, [isLoaded, camera])

  // 2. Meditation Mode Entrance & Exit transitions
  useEffect(() => {
    if (!hasRevealed.current) return

    if (isMeditationMode !== prevMeditationRef.current) {
      prevMeditationRef.current = isMeditationMode

      if (isMeditationMode) {
        // ── ENTERING MEDITATION MODE ──
        // 1. Save user's current camera position and target
        savedCameraState.current = {
          pos: camera.position.clone(),
          target: controlsRef.current ? controlsRef.current.target.clone() : new THREE.Vector3(0, 1.2, 0),
        }

        // 2. Smoothly transition to serene meditation hero viewpoint
        const meditationStartPos = new THREE.Vector3(0, 2.0, 10.5)
        const meditationLookTarget = new THREE.Vector3(0, 1.4, 0)

        animateCameraTo(meditationStartPos, meditationLookTarget, 2.2, 'power2.inOut', () => {
          isMeditationActive.current = true
        })
      } else {
        // ── EXITING MEDITATION MODE ──
        isMeditationActive.current = false

        // Smoothly restore previous camera state
        const restorePos = savedCameraState.current?.pos ?? new THREE.Vector3(...PRESET_CONFIGS.fullBody.pos)
        const restoreTarget = savedCameraState.current?.target ?? new THREE.Vector3(...PRESET_CONFIGS.fullBody.target)

        animateCameraTo(restorePos, restoreTarget, 1.8, 'power2.inOut', () => {
          savedCameraState.current = null
          if (controlsRef.current) {
            controlsRef.current.enabled = true
            controlsRef.current.update()
          }
        })
      }
    }
  }, [isMeditationMode, camera, animateCameraTo])

  // 3. Camera Reset trigger (e.g. from HUD "↺ Reset View")
  useEffect(() => {
    if (!hasRevealed.current || isMeditationMode) return
    if (cameraResetNonce !== prevResetNonceRef.current) {
      prevResetNonceRef.current = cameraResetNonce
      prevPresetRef.current = 'fullBody'
      const cfg = PRESET_CONFIGS.fullBody
      animateCameraTo(cfg.pos, cfg.target, 1.8)
    }
  }, [cameraResetNonce, isMeditationMode, animateCameraTo])

  // 4. Sacred Element Focus trigger (from 3D hitbox click or DivineInfoPanel "Focus View")
  useEffect(() => {
    if (!hasRevealed.current || isMeditationMode) return
    if (focusElementNonce !== prevFocusNonceRef.current) {
      prevFocusNonceRef.current = focusElementNonce
      prevPresetRef.current = cameraPreset

      if (!activeElement) return

      if (activeElement === 'linga') {
        const { target, focus, duration } = getShivalingaTargetAndFocus()
        animateCameraTo(focus, target, duration)
      } else {
        const elementData = DIVINE_ELEMENTS[activeElement]
        if (elementData) {
          animateCameraTo(elementData.cameraFocus, elementData.cameraTarget, 1.8)
        }
      }
    }
  }, [focusElementNonce, activeElement, cameraPreset, isMeditationMode, animateCameraTo, getShivalingaTargetAndFocus])

  // 5. Preset viewpoint transitions from bottom HUD pills
  useEffect(() => {
    if (!hasRevealed.current || isMeditationMode) return
    if (cameraPreset !== prevPresetRef.current) {
      prevPresetRef.current = cameraPreset

      if (cameraPreset === 'linga') {
        const { target, focus, duration } = getShivalingaTargetAndFocus()
        animateCameraTo(focus, target, duration)
      } else {
        const config = PRESET_CONFIGS[cameraPreset]
        if (config) {
          animateCameraTo(config.pos, config.target, 1.8)
        }
      }
    }
  }, [cameraPreset, isMeditationMode, animateCameraTo, getShivalingaTargetAndFocus])

  // Ambient drifting (pre-load floating + slow celestial breathing drift during Meditation Mode)
  useFrame(({ clock }) => {
    if (!isLoaded && !hasRevealed.current) {
      const t = clock.elapsedTime
      camera.position.x = Math.sin(t * 0.1) * 3
      camera.position.y = 18 + Math.cos(t * 0.08) * 1.5
      camera.lookAt(0, 2, 0)
      return
    }

    // Slow celestial breathing drift during Meditation Mode
    if (isMeditationMode && isMeditationActive.current && !isTransitioning.current) {
      const t = clock.elapsedTime
      // Ultra-gentle Lissajous drift around hero composition
      const driftX = Math.sin(t * 0.08) * 1.2
      const driftY = 2.0 + Math.sin(t * 0.05) * 0.35
      const driftZ = 10.5 + Math.cos(t * 0.06) * 0.6
      camera.position.set(driftX, driftY, driftZ)

      const targetY = 1.4 + Math.sin(t * 0.05) * 0.08
      if (controlsRef.current) {
        controlsRef.current.target.set(0, targetY, 0)
      }
      camera.lookAt(0, targetY, 0)
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={isLoaded && !isMeditationMode && !isTransitioning.current}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.75}
      zoomSpeed={0.9}
      panSpeed={0.8}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
      minDistance={1.2}
      maxDistance={70}
      maxPolarAngle={Math.PI * 0.84}
      minPolarAngle={Math.PI * 0.12}
      autoRotate={isLoaded && autoRotate && !isMeditationMode && !isTransitioning.current}
      autoRotateSpeed={0.35}
      makeDefault
    />
  )
}
