import { create } from 'zustand'
import { DivineElementId } from '../data/divineElements'

export type CameraPreset = 'cosmic' | 'fullBody' | 'face' | 'trishul' | 'linga'

interface CosmicState {
  // ── Existing Phase 1 & 2 State (Strictly Preserved for Backward Compatibility) ──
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

  // ── Phase 3: Divine Interactions & Meditation Mode ──
  activeElement: DivineElementId | null
  isMeditationMode: boolean
  isInfoPanelOpen: boolean
  cameraResetNonce: number
  focusElementNonce: number

  selectElement: (id: DivineElementId | null) => void
  closeInfoPanel: () => void
  toggleMeditationMode: () => void
  setMeditationMode: (active: boolean) => void
  triggerResetCamera: () => void
  triggerFocusElement: (id: DivineElementId) => void
}

export const useCosmicStore = create<CosmicState>((set) => ({
  // Existing Phase 1 & 2 initial state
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

  // Phase 3 initial state & robust state transitions
  activeElement: null,
  isMeditationMode: false,
  isInfoPanelOpen: false,
  cameraResetNonce: 0,
  focusElementNonce: 0,

  selectElement: (id) =>
    set((s) => ({
      activeElement: id,
      isInfoPanelOpen: id !== null,
      isMeditationMode: false, // Exit meditation if interacting with a sacred attribute
      focusElementNonce: id !== null ? s.focusElementNonce + 1 : s.focusElementNonce,
      // Synchronize cameraPreset when selecting Trishul or Shivalinga
      cameraPreset: id === 'trishul' ? 'trishul' : id === 'linga' ? 'linga' : s.cameraPreset,
    })),

  closeInfoPanel: () =>
    set({
      isInfoPanelOpen: false,
      activeElement: null,
    }),

  toggleMeditationMode: () =>
    set((s) => {
      const nextMeditation = !s.isMeditationMode
      return {
        isMeditationMode: nextMeditation,
        isInfoPanelOpen: false,
        activeElement: null,
        autoRotate: nextMeditation ? true : s.autoRotate,
      }
    }),

  setMeditationMode: (active) =>
    set((s) => ({
      isMeditationMode: active,
      isInfoPanelOpen: false,
      activeElement: null,
      autoRotate: active ? true : s.autoRotate,
    })),

  triggerResetCamera: () =>
    set((s) => ({
      cameraPreset: 'fullBody',
      cameraResetNonce: s.cameraResetNonce + 1,
      isMeditationMode: false,
      isInfoPanelOpen: false,
      activeElement: null,
    })),

  triggerFocusElement: (id) =>
    set((s) => ({
      activeElement: id,
      isInfoPanelOpen: true,
      focusElementNonce: s.focusElementNonce + 1,
      cameraPreset: id === 'trishul' ? 'trishul' : id === 'linga' ? 'linga' : s.cameraPreset,
    })),
}))
