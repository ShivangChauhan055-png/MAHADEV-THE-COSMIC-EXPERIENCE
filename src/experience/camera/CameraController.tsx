import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function CameraController() {
  const { camera } = useThree()
  const mouse    = useRef({ x: 0, y: 0 })
  const target   = useRef({ x: 0, y: 0 })
  const timeRef  = useRef(0)

  // Listen to pointer movement (desktop + touch)
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x =  (e.clientX / window.innerWidth  - 0.5) * 2
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0]
      mouse.current.x =  (t.clientX / window.innerWidth  - 0.5) * 2
      mouse.current.y = -(t.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMove,  { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onTouch)
    }
  }, [])

  useFrame((_, delta) => {
    timeRef.current += delta

    // Smooth-follow mouse with gentle parallax
    const lerpFactor = 0.025
    target.current.x = THREE.MathUtils.lerp(target.current.x, mouse.current.x * 2.5, lerpFactor)
    target.current.y = THREE.MathUtils.lerp(target.current.y, mouse.current.y * 1.2, lerpFactor)

    // Add a slow breathing orbit on top of the mouse drift
    const breathe = 0.6
    camera.position.x = target.current.x + Math.sin(timeRef.current * 0.08) * breathe
    camera.position.y = target.current.y + Math.sin(timeRef.current * 0.12) * breathe * 0.5
    camera.position.z = 15 + Math.sin(timeRef.current * 0.07) * 0.8

    camera.lookAt(0, 0, 0)
  })

  return null
}
