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

          // Deep celestial Himalayan cosmic palette (indigo, deep blue, subtle warm stardust)
          vec3 dark       = vec3(0.01, 0.01, 0.03);  // void black
          vec3 deepIndigo = vec3(0.03, 0.04, 0.15);  // deep cosmic indigo
          vec3 coldBlue   = vec3(0.02, 0.07, 0.24);  // high-altitude celestial blue
          vec3 stardust   = vec3(0.08, 0.06, 0.03);  // subtle warm stardust glow

          vec3 col = mix(dark, deepIndigo, n);
          col = mix(col, coldBlue, n2 * 0.55);
          col = mix(col, stardust, fbm(p * 0.5) * 0.28);

          float alpha = smoothstep(0.12, 0.65, n) * 0.68;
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

      {/* ─── Balanced Cinematic Lighting ───────────────────────────────── */}

      {/* Deep celestial indigo ambient base */}
      <ambientLight intensity={0.05} color="#0d1326" />

      {/* Primary golden divine radiance — represents Mahadev's Jyoti */}
      <pointLight position={[0, 8, 0]} intensity={3.2} color="#d4af37" distance={100} decay={2} />

      {/* Cool cosmic silver-blue rim light — from behind/left */}
      <pointLight position={[-30, 18, -25]} intensity={2.2} color="#81d4fa" distance={120} decay={2} />

      {/* Subtle warm snowy bounce light from the Kailash altar */}
      <pointLight position={[0, -18, 12]} intensity={0.9} color="#ffab76" distance={80} decay={2} />

      {/* Serene celestial starlight fill */}
      <pointLight position={[25, 6, 15]} intensity={0.5} color="#5c6bc0" distance={80} decay={2} />

      {/* Deep-space atmospheric perspective fog */}
      <fog attach="fog" args={['#020108', 140, 800]} />
    </>
  )
}
