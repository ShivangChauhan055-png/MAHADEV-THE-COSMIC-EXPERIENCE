import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import * as THREE from 'three'

// ─── Nebula backdrop – animates via noise shader ─────────────────────────────
function NebulaSphere() {
  const matRef = useRef<THREE.ShaderMaterial | null>(null)

  const { vertexShader, fragmentShader, uniforms } = useMemo(() => {
    return {
      vertexShader: /* glsl */ `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vPos;
        uniform float uTime;

        float hash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float noise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i),               hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }

        float fbm(vec3 p) {
          float v = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 5; i++) {
            v += amp * noise(p);
            p  = p * 2.1 + 0.9;
            amp *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 p = normalize(vPos) * 1.8 + uTime * 0.012;
          float n = fbm(p);
          float n2 = fbm(p * 1.6 + 2.3);

          // Deep-space palette
          vec3 dark    = vec3(0.02, 0.0,  0.06);  // near-black purple
          vec3 purple  = vec3(0.08, 0.02, 0.22);  // mid purple
          vec3 blue    = vec3(0.02, 0.06, 0.28);  // deep blue
          vec3 magenta = vec3(0.18, 0.02, 0.14);  // hint of magenta

          vec3 col = mix(dark, purple, n);
          col = mix(col, blue,    n2 * 0.5);
          col = mix(col, magenta, fbm(p * 0.5) * 0.25);

          float alpha = smoothstep(0.1, 0.65, n) * 0.75;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      uniforms: { uTime: { value: 0 } },
    }
  }, [])

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <mesh>
      <sphereGeometry args={[900, 48, 48]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  )
}

// ─── Soft volumetric God-ray cone from above ─────────────────────────────────
function CosmicGodRay() {
  const matRef = useRef<THREE.ShaderMaterial | null>(null)

  const { vertexShader, fragmentShader, uniforms } = useMemo(() => ({
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;

      void main() {
        // vUv.y = 0 at base (wide), 1 at apex (narrow)
        float r = abs(vUv.x - 0.5) * 2.0; // 0=center, 1=edge
        float falloff = smoothstep(1.0, 0.0, r);
        float height  = smoothstep(1.0, 0.0, vUv.y);
        float pulse   = 0.7 + 0.3 * sin(uTime * 0.6);
        float alpha   = falloff * height * 0.08 * pulse;
        vec3  col     = mix(vec3(0.5, 0.3, 1.0), vec3(1.0, 0.85, 0.4), 1.0 - vUv.y);
        gl_FragColor  = vec4(col, alpha);
      }
    `,
    uniforms: { uTime: { value: 0 } },
  }), [])

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.elapsedTime
  })

  return (
    // Cone pointing downward, apex at top where the divine orb sits
    <mesh position={[0, 60, 0]} rotation={[Math.PI, 0, 0]}>
      <coneGeometry args={[55, 120, 48, 1, true]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

// ─── Main export ─────────────────────────────────────────────────────────────
export default function CosmicEnvironment() {
  return (
    <>
      {/* Deep-space star field */}
      <Stars
        radius={600}
        depth={120}
        count={6000}
        factor={5}
        saturation={0.9}
        fade
        speed={0.4}
      />

      {/* Animated nebula shell */}
      <NebulaSphere />

      {/* Divine light cone */}
      <CosmicGodRay />

      {/* ─── Lighting ───────────────────────────────────────────────── */}

      {/* Very dim purple-blue ambient */}
      <ambientLight intensity={0.04} color="#1a0a3e" />

      {/* Primary golden divine light — represents Shiva's presence */}
      <pointLight position={[0, 8, 0]}    intensity={4}   color="#c9a84c" distance={100} decay={2} />

      {/* Cool cosmic blue rim — from behind/left */}
      <pointLight position={[-30, 15, -30]} intensity={2.5} color="#4fc3f7" distance={120} decay={2} />

      {/* Subtle warm fill from below */}
      <pointLight position={[0, -20, 10]}  intensity={1.5} color="#ff6b35" distance={80}  decay={2} />

      {/* Purple accent */}
      <pointLight position={[25, 5, 15]}   intensity={1.2} color="#9c27b0" distance={80}  decay={2} />

      {/* Deep-space fog */}
      <fog attach="fog" args={['#02000a', 120, 700]} />
    </>
  )
}
