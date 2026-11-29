import { create } from 'zustand'

interface CosmicState {
  isLoaded: boolean
  loadingProgress: number
  audioEnabled: boolean
  setLoaded: (v: boolean) => void
  setLoadingProgress: (v: number) => void
  toggleAudio: () => void
}

export const useCosmicStore = create<CosmicState>((set) => ({
  isLoaded: false,
  loadingProgress: 0,
  audioEnabled: false,

  setLoaded: (v) => set({ isLoaded: v }),
  setLoadingProgress: (v) => set({ loadingProgress: v }),
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
}))
