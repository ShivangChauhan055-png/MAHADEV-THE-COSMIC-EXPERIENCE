import { create } from 'zustand'
import { DivineElementId } from '../data/divineElements'
import { AudioLayerId, AudioPresetId, DEFAULT_PRESET, DEFAULT_MASTER_VOLUME } from '../audio/audioPresets'
import { AUDIO_PRESETS } from '../audio/audioPresets'

export type CameraPreset = 'cosmic' | 'fullBody' | 'face' | 'trishul' | 'linga'

interface CosmicState {
  // ── Phase 1 & 2 State (Strictly Preserved) ──────────────────────────────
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

  // ── Phase 3: Divine Interactions & Meditation Mode ───────────────────────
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

  // ── Phase 4: Divine Audio — ॐ NAAD ──────────────────────────────────────
  audioPreset: AudioPresetId
  masterVolume: number
  layerVolumes: Record<AudioLayerId, number>
  layerMuted: Record<AudioLayerId, boolean>
  isNaadPanelOpen: boolean

  setAudioPreset: (preset: AudioPresetId) => void
  setMasterVolume: (v: number) => void
  setLayerVolume: (id: AudioLayerId, v: number) => void
  toggleLayerMute: (id: AudioLayerId) => void
  setNaadPanelOpen: (open: boolean) => void
  toggleNaadPanel: () => void
}

const DEFAULT_LAYER_VOLUMES = { ...AUDIO_PRESETS[DEFAULT_PRESET] }
const DEFAULT_LAYER_MUTED: Record<AudioLayerId, boolean> = {
  drone: false,
  chant: false,
  wind:  false,
  bells: false,
  damru: false,
}

export const useCosmicStore = create<CosmicState>((set) => ({
  // ── Phase 1 & 2 initial state ────────────────────────────────────────────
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

  // ── Phase 3 initial state ────────────────────────────────────────────────
  activeElement: null,
  isMeditationMode: false,
  isInfoPanelOpen: false,
  cameraResetNonce: 0,
  focusElementNonce: 0,

  selectElement: (id) =>
    set((s) => ({
      activeElement: id,
      isInfoPanelOpen: id !== null,
      isMeditationMode: false,
      focusElementNonce: id !== null ? s.focusElementNonce + 1 : s.focusElementNonce,
      cameraPreset: id === 'trishul' ? 'trishul' : id === 'linga' ? 'linga' : s.cameraPreset,
    })),

  closeInfoPanel: () =>
    set({ isInfoPanelOpen: false, activeElement: null }),

  toggleMeditationMode: () =>
    set((s) => ({
      isMeditationMode: !s.isMeditationMode,
      isInfoPanelOpen: false,
      activeElement: null,
      isNaadPanelOpen: false,
    })),

  setMeditationMode: (active) =>
    set({
      isMeditationMode: active,
      isInfoPanelOpen: false,
      activeElement: null,
      isNaadPanelOpen: false,
    }),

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

  // ── Phase 4 initial state ────────────────────────────────────────────────
  audioPreset: DEFAULT_PRESET,
  masterVolume: DEFAULT_MASTER_VOLUME,
  layerVolumes: DEFAULT_LAYER_VOLUMES,
  layerMuted: DEFAULT_LAYER_MUTED,
  isNaadPanelOpen: false,

  setAudioPreset: (preset) =>
    set({ audioPreset: preset, layerVolumes: { ...AUDIO_PRESETS[preset] } }),

  setMasterVolume: (v) =>
    set({ masterVolume: Math.max(0, Math.min(1, v)) }),

  setLayerVolume: (id, v) =>
    set((s) => ({
      layerVolumes: { ...s.layerVolumes, [id]: Math.max(0, Math.min(1, v)) },
    })),

  toggleLayerMute: (id) =>
    set((s) => ({
      layerMuted: { ...s.layerMuted, [id]: !s.layerMuted[id] },
    })),

  setNaadPanelOpen: (open) => set({ isNaadPanelOpen: open }),
  toggleNaadPanel: () => set((s) => ({ isNaadPanelOpen: !s.isNaadPanelOpen })),
}))
