import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

export default function CosmicFX() {
  return (
    <EffectComposer multisampling={0}>
      {/* Bloom — makes emissive materials glow beautifully */}
      <Bloom
        intensity={2.2}
        luminanceThreshold={0.08}
        luminanceSmoothing={0.85}
        mipmapBlur
        radius={0.75}
      />

      {/* Vignette — cinematic letterbox darkening at edges */}
      <Vignette
        offset={0.45}
        darkness={0.75}
        eskil={false}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  )
}
