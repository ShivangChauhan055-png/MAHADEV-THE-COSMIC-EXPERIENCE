import { create } from 'zustand'

export type CameraPreset = 'cosmic' | 'fullBody' | 'face' | 'trishul' | 'linga'

interface CosmicState {
  isLoaded: boolean
  loadingProgress: number
  audioEnabled: boolean
  autoRotate: boolean
  cameraPreset: CameraPreset

  setLoaded: (v: boolean) => void
  setLoadingProgress: (v: number) => void
  toggleAudio: () => void
  toggleAutoRotate: () => void
  setCameraPreset: (preset: CameraPreset) => void
}

export const useCosmicStore = create<CosmicState>((set) => ({
  isLoaded: false,
  loadingProgress: 0,
  audioEnabled: false,
  autoRotate: true,
  cameraPreset: 'fullBody',

  setLoaded: (v) => set({ isLoaded: v }),
  setLoadingProgress: (v) => set({ loadingProgress: v }),
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  toggleAutoRotate: () => set((s) => ({ autoRotate: !s.autoRotate })),
  setCameraPreset: (preset) => set({ cameraPreset: preset }),
}))
