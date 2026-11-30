/**
 * audioPresets.ts
 *
 * Defines layer volume values for each of the three presets.
 * Values are 0.0 (silent) to 1.0 (full layer volume).
 * Master volume is applied separately on top of these.
 *
 * Presets:
 *  cosmic     — open, expansive; drone + gentle wind; bells sparse
 *  meditation — intimate focus; chant prominent, no bells/damru
 *  temple     — ceremonial; chant + bells + damru prominent
 */

export type AudioLayerId = 'drone' | 'chant' | 'wind' | 'bells' | 'damru'

export interface AudioPresetConfig {
  drone: number
  chant: number
  wind: number
  bells: number
  damru: number
}

export type AudioPresetId = 'cosmic' | 'meditation' | 'temple'

export const AUDIO_PRESETS: Record<AudioPresetId, AudioPresetConfig> = {
  cosmic: {
    drone: 0.75,
    chant: 0.55,
    wind:  0.50,
    bells: 0.00, // Cosmic: Om + Himalayan Wind + Drone (no bells/damru)
    damru: 0.00,
  },
  meditation: {
    drone: 0.40, // Subtle Drone
    chant: 0.45, // Soft Om
    wind:  0.25, // Gentle Wind
    bells: 0.00, // Silence bells in meditation
    damru: 0.00, // Silence damru in meditation
  },
  temple: {
    drone: 0.50, // Balanced Drone
    chant: 0.65, // Om
    wind:  0.30, // Wind
    bells: 0.60, // Occasional Temple Bells
    damru: 0.45, // Subtle Damru
  },
}

export const LAYER_LABELS: Record<AudioLayerId, string> = {
  drone: 'Cosmic Drone',
  chant: 'ॐ Chanting',
  wind:  'Himalayan Wind',
  bells: 'Temple Bells',
  damru: 'Damru',
}

export const LAYER_ICONS: Record<AudioLayerId, string> = {
  drone: '〰',
  chant: 'ॐ',
  wind:  '🌬',
  bells: '🔔',
  damru: '🥁',
}

/** Paths relative to public/ root. File must exist for layer to be available. */
export const LAYER_ASSET_PATHS: Partial<Record<AudioLayerId, string>> = {
  chant: '/audio/om-chant.mp3',
  wind:  '/audio/himalayan-wind.mp3',
  bells: '/audio/temple-bell.mp3',
  damru: '/audio/damru.mp3',
  // drone has no file — it is fully synthesized
}

export const DEFAULT_MASTER_VOLUME = 0.75
export const DEFAULT_PRESET: AudioPresetId = 'cosmic'
