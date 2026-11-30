import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

export default function CosmicFX() {
  return (
    <EffectComposer multisampling={0}>
      {/* Bloom — refined cinematic glow targeted strictly at emissive sacred elements */}
      <Bloom
        intensity={1.35}
        luminanceThreshold={0.35}
        luminanceSmoothing={0.55}
        mipmapBlur
        radius={0.7}
      />

      {/* Vignette — subtle cinematic optical letterbox focusing attention on Mahadev */}
      <Vignette
        offset={0.42}
        darkness={0.62}
        eskil={false}
        blendFunction={BlendFunction.NORMAL}
      />
    </EffectComposer>
  )
}
