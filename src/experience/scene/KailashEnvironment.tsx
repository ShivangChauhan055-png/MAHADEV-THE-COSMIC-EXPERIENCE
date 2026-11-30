import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// ─── Atmospheric Mountain Terrain Shader ─────────────────────────────────────
// Blends exposed dark Himalayan granite with fresh glacial snow and distant cosmic haze
const mountainVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vElevation;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vElevation = position.y;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const mountainFragmentShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vElevation;

  uniform vec3 uSunDirection;
  uniform vec3 uMoonColor;
  uniform vec3 uFogColor;
  uniform float uSnowLine;
  uniform float uPeakHeight;

  void main() {
    // Surface slope: 1.0 = flat plateau, 0.0 = sheer vertical cliff
    vec3 up = vec3(0.0, 1.0, 0.0);
    float slope = clamp(dot(vNormal, up), 0.0, 1.0);

    // Height ratio between base and summit
    float heightFactor = clamp((vElevation - uSnowLine) / (uPeakHeight - uSnowLine), 0.0, 1.0);

    // Deep Himalayan slate rock colors
    vec3 deepRock = vec3(0.05, 0.07, 0.13); // dark indigo granite
    vec3 midRock  = vec3(0.12, 0.15, 0.24); // weathered stone slate
    vec3 rockCol  = mix(deepRock, midRock, smoothstep(-5.0, 15.0, vElevation));

    // Glacial snow colors
    vec3 snowPure   = vec3(0.88, 0.94, 1.00); // pristine summit snow
    vec3 snowShadow = vec3(0.52, 0.68, 0.88); // snow in blue celestial shadow
    vec3 snowCol    = mix(snowShadow, snowPure, slope);

    // Snow settles on higher altitudes and gentler slopes
    float snowThreshold = mix(0.75, 0.25, heightFactor);
    float snowCoverage  = smoothstep(snowThreshold - 0.2, snowThreshold + 0.1, slope) * smoothstep(0.0, 0.35, heightFactor);
    vec3 surfaceColor   = mix(rockCol, snowCol, snowCoverage);

    // Subtle blue moonlight lighting
    vec3 lightDir = normalize(uSunDirection);
    float NdotL   = max(dot(vNormal, lightDir), 0.0);
    vec3 diffuse  = surfaceColor * (0.35 + 0.65 * NdotL * uMoonColor);

    // Soft celestial rim sheen on snowy ridges
    vec3 viewDir  = normalize(-vWorldPos);
    float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.0);
    diffuse += snowCol * fresnel * 0.25 * snowCoverage;

    // Atmospheric perspective haze (blends distant peaks into deep cosmic space)
    float dist = length(vWorldPos.xz);
    float haze = smoothstep(60.0, 240.0, dist);
    vec3 finalColor = mix(diffuse, uFogColor, haze * 0.78);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`

// ─── Procedural Mount Kailash Peak ───────────────────────────────────────────
// Creates the iconic symmetrical dome-pyramid sacred peak with stepped ridges
function MountKailashPeak() {
  const { geometry, material } = useMemo(() => {
    const geo = new THREE.ConeGeometry(38, 54, 48, 48, false)
    const pos = geo.attributes.position

    // Sculpt natural Kailash ridges and horizontal glacial striations
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i)
      let y = pos.getY(i)
      let z = pos.getZ(i)

      // Radius from center at current height
      const r = Math.sqrt(x * x + z * z)
      const angle = Math.atan2(z, x)

      // 4 cardinal faces of Mount Kailash (North, South, East, West sacred faces)
      const fourFaces = Math.abs(Math.cos(angle * 2.0)) * 0.18
      const ridgeNoise = Math.sin(angle * 8.0) * 0.08 * (1.0 - y / 54.0)

      // Horizontal glacial rock bands (strata)
      const horizontalBands = Math.sin(y * 1.8) * 0.06

      // Micro-irregularity
      const fineNoise = (Math.sin(x * 0.6) * Math.cos(z * 0.6)) * 0.05

      const deform = 1.0 + fourFaces + ridgeNoise + horizontalBands + fineNoise
      x *= deform
      z *= deform

      pos.setXYZ(i, x, y, z)
    }
    geo.computeVertexNormals()

    const mat = new THREE.ShaderMaterial({
      vertexShader: mountainVertexShader,
      fragmentShader: mountainFragmentShader,
      uniforms: {
        uSunDirection: { value: new THREE.Vector3(0.5, 0.8, 0.3) },
        uMoonColor:    { value: new THREE.Vector3(0.7, 0.85, 1.0) },
        uFogColor:     { value: new THREE.Vector3(0.02, 0.01, 0.08) },
        uSnowLine:     { value: -4.0 },
        uPeakHeight:   { value: 24.0 },
      },
    })

    return { geometry: geo, material: mat }
  }, [])

  return (
    <group position={[0, 4, -145]}>
      <mesh geometry={geometry} material={material} />
    </group>
  )
}

// ─── Layered Himalayan Mountain Ridges ────────────────────────────────────────
// Sweeping organic mountain ridges flanking Mount Kailash on the left & right
function HimalayanRidges() {
  const { geometry, material } = useMemo(() => {
    // Wide horizontal terrain ribbon spanning the horizon
    const WIDTH = 340
    const DEPTH = 70
    const SEG_X = 96
    const SEG_Z = 28
    const geo = new THREE.PlaneGeometry(WIDTH, DEPTH, SEG_X, SEG_Z)
    geo.rotateX(-Math.PI / 2)

    const pos = geo.attributes.position

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)

      // Distance from center to create a natural gap behind Mahadev
      const centerDist = Math.abs(x)

      // Undulating mountain ridge heights using multi-octave harmonic sines
      let h = Math.sin(x * 0.035) * 14.0
      h += Math.cos(x * 0.075 + 1.2) * 8.5
      h += Math.sin(x * 0.16 + z * 0.08) * 4.5
      h += (Math.sin(x * 0.32) * Math.cos(z * 0.2)) * 2.2

      // Depth falloff: peaks in mid-depth, sloping gently to base
      const depthFactor = Math.sin(((z + DEPTH * 0.5) / DEPTH) * Math.PI)
      h *= depthFactor

      // Soften center so Mount Kailash peak dominates the central viewpoint
      const valleyTaper = smoothstep(20.0, 90.0, centerDist)
      h = mix(h * 0.35, h * 1.15, valleyTaper)

      // Base elevation
      const finalY = h - 6.0
      pos.setY(i, finalY)
    }

    geo.computeVertexNormals()

    const mat = new THREE.ShaderMaterial({
      vertexShader: mountainVertexShader,
      fragmentShader: mountainFragmentShader,
      uniforms: {
        uSunDirection: { value: new THREE.Vector3(0.5, 0.8, 0.3) },
        uMoonColor:    { value: new THREE.Vector3(0.65, 0.8, 1.0) },
        uFogColor:     { value: new THREE.Vector3(0.02, 0.01, 0.08) },
        uSnowLine:     { value: -4.0 },
        uPeakHeight:   { value: 16.0 },
      },
    })

    return { geometry: geo, material: mat }
  }, [])

  function mix(a: number, b: number, t: number) {
    return a * (1 - t) + b * t
  }
  function smoothstep(min: number, max: number, value: number) {
    const x = Math.max(0, Math.min(1, (value - min) / (max - min)))
    return x * x * (3 - 2 * x)
  }

  return (
    <group position={[0, -2, -165]}>
      <mesh geometry={geometry} material={material} />
    </group>
  )
}

// ─── Kailash Rocky Snow Plateau (Altar beneath Mahadev) ───────────────────────
function SacredPedestal() {
  const { geometry, material } = useMemo(() => {
    // Stepped faceted organic Kailash rock plinth
    const geo = new THREE.CylinderGeometry(2.8, 3.8, 1.2, 32, 2)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const noise = Math.sin(x * 3.5) * Math.cos(z * 3.5) * 0.12
      pos.setXYZ(i, x + noise, y, z + noise)
    }
    geo.computeVertexNormals()

    const mat = new THREE.MeshStandardMaterial({
      color: '#10141f',
      roughness: 0.85,
      metalness: 0.2,
      flatShading: true,
    })

    return { geometry: geo, material: mat }
  }, [])

  return (
    <group position={[0, -3.6, 0]}>
      {/* Rocky plinth */}
      <mesh geometry={geometry} material={material} receiveShadow />

      {/* Fresh snow cover rim on top of rock */}
      <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0, 2.75, 48]} />
        <meshStandardMaterial
          color="#e2effa"
          roughness={0.4}
          metalness={0.05}
          emissive="#b0bec5"
          emissiveIntensity={0.05}
        />
      </mesh>
    </group>
  )
}

// ─── Atmospheric Glacial Mist – Custom Gaussian Circular Shader ──────────────
const mistVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSpeed;
  attribute float aOffset;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * aSpeed + aOffset * 6.28318) * 0.35;
    pos.x += cos(uTime * (aSpeed * 0.4) + aOffset * 3.14159) * 0.25;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aSize * uPixelRatio * (160.0 / -mv.z), 1.0, 14.0);
    gl_Position = projectionMatrix * mv;

    vAlpha = 0.4 + sin(uTime * aSpeed + aOffset) * 0.2;
  }
`

const mistFragmentShader = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    // Smooth Gaussian radial falloff (soft glowing circle)
    float soft = exp(-d * d * 3.2);
    float alpha = soft * vAlpha * 0.10;

    vec3 col = mix(vec3(0.55, 0.85, 1.0), vec3(0.9, 0.95, 1.0), soft);
    gl_FragColor = vec4(col, alpha);
  }
`

function MountainMist() {
  const mistRef = useRef<THREE.Points>(null)

  const { geometry, material } = useMemo(() => {
    const COUNT = 160
    const positions = new Float32Array(COUNT * 3)
    const sizes = new Float32Array(COUNT)
    const speeds = new Float32Array(COUNT)
    const offsets = new Float32Array(COUNT)

    for (let i = 0; i < COUNT; i++) {
      // Subtle ambient particles hovering in the distant valley
      positions[i * 3]     = (Math.random() - 0.5) * 60
      positions[i * 3 + 1] = -3.8 + Math.random() * 3.0
      positions[i * 3 + 2] = -8 - Math.random() * 40

      sizes[i]   = 1.2 + Math.random() * 2.2
      speeds[i]  = 0.3 + Math.random() * 0.5
      offsets[i] = Math.random()
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
    geo.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1))

    const mat = new THREE.ShaderMaterial({
      vertexShader: mistVertexShader,
      fragmentShader: mistFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    return { geometry: geo, material: mat }
  }, [])

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime
    if (mistRef.current) {
      mistRef.current.rotation.y = clock.elapsedTime * 0.004
    }
  })

  return <points ref={mistRef} geometry={geometry} material={material} />
}

// ─── Main Kailash Environment Export ─────────────────────────────────────────
export default function KailashEnvironment() {
  return (
    <group>
      {/* Sacred Plateau / Pedestal beneath Mahadev */}
      <SacredPedestal />

      {/* Iconic Mount Kailash Central Sacred Summit */}
      <MountKailashPeak />

      {/* Panoramic Layered Himalayan Mountain Ranges */}
      <HimalayanRidges />

      {/* Atmospheric Glacial Mist */}
      <MountainMist />

      {/* Pristine Himalayan Celestial Moonlight */}
      <directionalLight
        position={[30, 45, -20]}
        color="#d0ebff"
        intensity={1.2}
      />
    </group>
  )
}
