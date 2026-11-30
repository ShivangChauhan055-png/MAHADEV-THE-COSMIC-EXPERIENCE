import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// ─── Constants ────────────────────────────────────────────────────────────────
const PARTICLE_COUNT = 35000

// ─── Shaders ─────────────────────────────────────────────────────────────────
const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aSpeed;
  attribute float aOffset;
  attribute vec3  aColor;

  varying vec3  vColor;
  varying float vAlpha;

  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vColor = aColor;

    // Per-particle twinkle
    float twinkle = sin(uTime * aSpeed + aOffset * 6.2832) * 0.4 + 0.6;
    vAlpha = twinkle;

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float pointSize = aSize * uPixelRatio * (280.0 / -mv.z);
    gl_PointSize = clamp(pointSize, 0.3, 10.0);
    gl_Position  = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3  vColor;
  varying float vAlpha;

  void main() {
    vec2  uv = gl_PointCoord - 0.5;
    float d  = length(uv) * 2.0;
    if (d > 1.0) discard;

    // Soft round sprite
    float core  = smoothstep(1.0, 0.0, d);
    float glow  = smoothstep(1.0, 0.0, d * 0.6) * 0.4;
    float alpha = (core + glow) * vAlpha * 0.85;

    gl_FragColor = vec4(vColor, alpha);
  }
`

// ─── Color palette ────────────────────────────────────────────────────────────
const PALETTE: [number, number, number][] = [
  [0.35, 0.65, 1.00], // ice blue
  [0.60, 0.30, 1.00], // electric purple
  [0.85, 0.72, 0.30], // gold
  [0.30, 0.95, 1.00], // cyan
  [1.00, 1.00, 1.00], // white
  [0.95, 0.50, 0.85], // rose
  [0.50, 1.00, 0.70], // mint
  [1.00, 0.70, 0.30], // amber
]

// ─── Component ───────────────────────────────────────────────────────────────
export default function CosmicDust() {
  const pointsRef = useRef<THREE.Points | null>(null)

  const { geometry, material } = useMemo(() => {
    const isMobile = typeof window !== 'undefined' && (window.innerWidth < 768 || 'ontouchstart' in window)
    const count = isMobile ? 14000 : 26000

    const positions = new Float32Array(count * 3)
    const sizes     = new Float32Array(count)
    const speeds    = new Float32Array(count)
    const offsets   = new Float32Array(count)
    const colors    = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      // ── Distribute across 3 spatial layers ──
      const layer = Math.random()
      let x = 0, y = 0, z = 0

      if (layer < 0.55) {
        // Spherical halo — most particles
        const theta = Math.random() * Math.PI * 2
        const phi   = Math.acos(2 * Math.random() - 1)
        const r     = Math.pow(Math.random(), 0.4) * 280
        x = r * Math.sin(phi) * Math.cos(theta)
        y = r * Math.sin(phi) * Math.sin(theta) * 0.35 // slight flatten
        z = r * Math.cos(phi)
      } else if (layer < 0.80) {
        // Galactic disk plane
        const theta = Math.random() * Math.PI * 2
        const r     = 40 + Math.pow(Math.random(), 0.3) * 380
        x = r * Math.cos(theta)
        y = (Math.random() - 0.5) * 25
        z = r * Math.sin(theta)
      } else {
        // Sparse deep-field particles
        x = (Math.random() - 0.5) * 1400
        y = (Math.random() - 0.5) * 500
        z = (Math.random() - 0.5) * 1400
      }

      positions[i * 3]     = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z

      sizes[i]   = 0.6 + Math.random() * 2.4
      speeds[i]  = 0.4 + Math.random() * 1.8
      offsets[i] = Math.random()

      // Pick a colour and add slight variation
      const col = PALETTE[Math.floor(Math.random() * PALETTE.length)]
      const jit = 0.15
      colors[i * 3]     = THREE.MathUtils.clamp(col[0] + (Math.random() - 0.5) * jit, 0, 1)
      colors[i * 3 + 1] = THREE.MathUtils.clamp(col[1] + (Math.random() - 0.5) * jit, 0, 1)
      colors[i * 3 + 2] = THREE.MathUtils.clamp(col[2] + (Math.random() - 0.5) * jit, 0, 1)
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize',    new THREE.BufferAttribute(sizes,     1))
    geo.setAttribute('aSpeed',   new THREE.BufferAttribute(speeds,    1))
    geo.setAttribute('aOffset',  new THREE.BufferAttribute(offsets,   1))
    geo.setAttribute('aColor',   new THREE.BufferAttribute(colors,    3))

    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime:       { value: 0 },
        uPixelRatio: { value: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, isMobile ? 1.5 : 2) },
      },
      transparent:   true,
      depthWrite:    false,
      blending:      THREE.AdditiveBlending,
    })

    return { geometry: geo, material: mat }
  }, [])

  // Clean disposal on unmount
  useRef(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  })

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime

    // Slow galaxy-wide rotation
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.elapsedTime * 0.018
      pointsRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.006) * 0.04
    }
  })

  return <points ref={pointsRef} geometry={geometry} material={material} />
}
