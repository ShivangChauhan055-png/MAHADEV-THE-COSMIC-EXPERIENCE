/**
 * DivineSoundEngine — Master audio engine for MAHADEV Phase 4.
 *
 * Architecture:
 *   One shared AudioContext → MasterGain → destination
 *   Each layer has its own GainNode connected to MasterGain.
 *   Muting any layer or the master simply ramps gain; context stays open.
 *
 * Layers:
 *   drone  — synthesized 136.1 Hz (DroneLayer, always available)
 *   chant  — Om chanting audio file (FileAudioLayer, unavailable until asset placed)
 *   wind   — Himalayan wind audio file (FileAudioLayer, unavailable until asset placed)
 *   bells  — Temple bell audio file, one-shot with cooldown (FileAudioLayer)
 *   damru  — Damru audio file, one-shot with cooldown (FileAudioLayer)
 *
 * Usage:
 *   divineSoundEngine.initialize()     // call on first user gesture
 *   divineSoundEngine.start()          // fade in all active layers
 *   divineSoundEngine.stop()           // fade out all layers (keeps context alive)
 *   divineSoundEngine.applyPreset(id)  // set layer volumes from preset
 *   divineSoundEngine.setLayerVolume(id, 0–1)
 *   divineSoundEngine.setMasterVolume(0–1)
 *   divineSoundEngine.toggleLayerMute(id)
 *   divineSoundEngine.getLayerAvailability()
 *   divineSoundEngine.destroy()        // full teardown (page unload)
 */

import { DroneLayer } from './layers/DroneLayer'
import { FileAudioLayer } from './layers/FileAudioLayer'
import {
  AudioLayerId,
  AudioPresetId,
  AudioPresetConfig,
  AUDIO_PRESETS,
  LAYER_ASSET_PATHS,
  DEFAULT_MASTER_VOLUME,
  DEFAULT_PRESET,
} from './audioPresets'

type ChangeListener = () => void

class DivineSoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null

  private drone: DroneLayer | null = null
  private fileLayerMap: Partial<Record<AudioLayerId, FileAudioLayer>> = {}

  private _isInitialized = false
  private _isRunning = false

  // Authoritative volume/mute state (persists even before init)
  private _masterVolume = DEFAULT_MASTER_VOLUME
  private _currentPreset: AudioPresetId = DEFAULT_PRESET
  private _layerVolumes: Record<AudioLayerId, number> = { ...AUDIO_PRESETS[DEFAULT_PRESET] }
  private _layerMuted: Record<AudioLayerId, boolean> = {
    drone: false, chant: false, wind: false, bells: false, damru: false,
  }

  // Saved state for Meditation Mode save/restore
  private _savedPreset: AudioPresetId | null = null
  private _savedLayerVolumes: Record<AudioLayerId, number> | null = null

  private _availability: Record<AudioLayerId, boolean> = {
    drone: true, // synthesized — always available
    chant: false,
    wind:  false,
    bells: false,
    damru: false,
  }

  private _listeners: Set<ChangeListener> = new Set()

  // ── Public read-only state accessors ───────────────────────────────────────

  get isInitialized() { return this._isInitialized }
  get isRunning() { return this._isRunning }
  get masterVolume() { return this._masterVolume }
  get currentPreset() { return this._currentPreset }

  getLayerVolume(id: AudioLayerId): number { return this._layerVolumes[id] }
  isLayerMuted(id: AudioLayerId): boolean  { return this._layerMuted[id] }
  isLayerAvailable(id: AudioLayerId): boolean { return this._availability[id] }

  getSnapshot() {
    return {
      isInitialized: this._isInitialized,
      isRunning: this._isRunning,
      masterVolume: this._masterVolume,
      currentPreset: this._currentPreset,
      layerVolumes: { ...this._layerVolumes },
      layerMuted: { ...this._layerMuted },
      availability: { ...this._availability },
    }
  }

  // ── Listener pattern (used by React hook) ─────────────────────────────────

  subscribe(cb: ChangeListener) {
    this._listeners.add(cb)
    return () => this._listeners.delete(cb)
  }

  private _notify() {
    this._listeners.forEach(cb => cb())
  }

  // ── Initialization ─────────────────────────────────────────────────────────

  /**
   * Initialize AudioContext and load file layers.
   * Must be called from a user gesture handler.
   * Safe to call multiple times — no-op after first call.
   */
  async initialize(): Promise<void> {
    if (this._isInitialized) return

    const AudioCtx = window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    this.ctx = new AudioCtx()

    this.masterGain = this.ctx.createGain()
    this.masterGain.gain.value = this._masterVolume
    this.masterGain.connect(this.ctx.destination)

    // ── Create DroneLayer (synthesized — always available) ──────────────────
    this.drone = new DroneLayer(this.ctx, this.masterGain)
    this.drone.start()

    // ── Create FileAudioLayers ──────────────────────────────────────────────
    const fileLayerConfigs: Array<{ id: AudioLayerId; loop: boolean; minSec?: number; maxSec?: number }> = [
      { id: 'chant', loop: true },
      { id: 'wind',  loop: true },
      { id: 'bells', loop: false, minSec: 18, maxSec: 45 },
      { id: 'damru', loop: false, minSec: 25, maxSec: 60 },
    ]

    const loadPromises = fileLayerConfigs.map(async ({ id, loop, minSec, maxSec }) => {
      const src = LAYER_ASSET_PATHS[id]
      if (!src) return

      const layer = new FileAudioLayer(this.ctx!, this.masterGain!, {
        src,
        loop,
        defaultVolume: this._layerVolumes[id],
        minIntervalSec: minSec,
        maxIntervalSec: maxSec,
      })

      await layer.load()
      this.fileLayerMap[id] = layer
      this._availability[id] = layer.isAvailable
    })

    await Promise.all(loadPromises)

    this._isInitialized = true

    // Handle browser tab visibility: pause AudioContext when hidden
    document.addEventListener('visibilitychange', this._handleVisibility)

    this._notify()
  }

  private _handleVisibility = () => {
    if (!this.ctx) return
    if (document.hidden) {
      this.ctx.suspend().catch(() => {})
    } else if (this._isRunning) {
      this.ctx.resume().catch(() => {})
    }
  }

  // ── Playback control ───────────────────────────────────────────────────────

  /** Fade in all non-muted layers. */
  start() {
    if (!this._isInitialized) return
    if (this._isRunning) return

    this._isRunning = true
    this.ctx?.resume().catch(() => {})

    // Drone fade-in preserves original 3.0s ramp
    if (this.drone && !this._layerMuted.drone) {
      this.drone.fadeIn(this._layerVolumes.drone)
    }

    // File layers
    const FILE_IDS: AudioLayerId[] = ['chant', 'wind', 'bells', 'damru']
    FILE_IDS.forEach(id => {
      const layer = this.fileLayerMap[id]
      if (layer?.isAvailable && !this._layerMuted[id]) {
        layer.fadeIn(this._layerVolumes[id])
      }
    })

    this._notify()
  }

  /** Fade out all layers. Context remains alive for quick restart. */
  stop() {
    if (!this._isInitialized || !this._isRunning) return
    this._isRunning = false

    this.drone?.fadeOut(1.5)

    const FILE_IDS: AudioLayerId[] = ['chant', 'wind', 'bells', 'damru']
    FILE_IDS.forEach(id => {
      this.fileLayerMap[id]?.fadeOut(1.5)
    })

    this._notify()
  }

  // ── Volume and mute control ────────────────────────────────────────────────

  setMasterVolume(v: number) {
    this._masterVolume = Math.max(0, Math.min(1, v))
    if (this.masterGain) {
      const now = this.ctx!.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now)
      this.masterGain.gain.linearRampToValueAtTime(this._masterVolume, now + 0.1)
    }
    this._notify()
  }

  setLayerVolume(id: AudioLayerId, v: number) {
    const clamped = Math.max(0, Math.min(1, v))
    this._layerVolumes[id] = clamped

    if (!this._isRunning || this._layerMuted[id]) {
      this._notify()
      return
    }

    if (id === 'drone') {
      this.drone?.setVolume(clamped)
    } else {
      this.fileLayerMap[id]?.setVolume(clamped)
    }

    this._notify()
  }

  toggleLayerMute(id: AudioLayerId) {
    const willMute = !this._layerMuted[id]
    this._layerMuted[id] = willMute

    if (!this._isInitialized || !this._isRunning) {
      this._notify()
      return
    }

    if (id === 'drone') {
      if (willMute) {
        this.drone?.fadeOut(0.8)
      } else {
        this.drone?.setVolume(this._layerVolumes.drone, 0.8)
      }
    } else {
      const layer = this.fileLayerMap[id]
      if (layer?.isAvailable) {
        if (willMute) {
          layer.fadeOut(0.8)
        } else {
          layer.fadeIn(this._layerVolumes[id], 0.8)
        }
      }
    }

    this._notify()
  }

  // ── Preset control ─────────────────────────────────────────────────────────

  /**
   * Apply a preset by cross-fading all layer volumes.
   * Does not override individual mute states.
   */
  applyPreset(id: AudioPresetId, fadeDuration = 1.5) {
    this._currentPreset = id
    const config: AudioPresetConfig = AUDIO_PRESETS[id]

    const ALL_LAYERS: AudioLayerId[] = ['drone', 'chant', 'wind', 'bells', 'damru']
    ALL_LAYERS.forEach(layerId => {
      this._layerVolumes[layerId] = config[layerId]

      if (!this._isRunning || this._layerMuted[layerId]) return

      if (layerId === 'drone') {
        this.drone?.setVolume(config.drone, fadeDuration)
      } else {
        const layer = this.fileLayerMap[layerId]
        if (layer?.isAvailable) {
          if (config[layerId] < 0.01) {
            layer.fadeOut(fadeDuration)
          } else {
            layer.setVolume(config[layerId], fadeDuration)
          }
        }
      }
    })

    this._notify()
  }

  // ── Meditation Mode preset save / restore ──────────────────────────────────

  /**
   * Save current preset + per-layer volumes, then apply Meditation preset.
   * Call when entering Meditation Mode.
   */
  saveAndApplyMeditationPreset() {
    // Only save once — don't overwrite a save that hasn't been restored yet
    if (this._savedPreset === null) {
      this._savedPreset = this._currentPreset
      this._savedLayerVolumes = { ...this._layerVolumes }
    }
    this.applyPreset('meditation', 2.0)
  }

  /**
   * Restore the preset and volumes saved before entering Meditation Mode.
   * Call when exiting Meditation Mode.
   */
  restoreFromMeditationPreset() {
    if (this._savedPreset === null) return

    const preset = this._savedPreset
    const volumes = this._savedLayerVolumes!

    this._savedPreset = null
    this._savedLayerVolumes = null

    this._currentPreset = preset
    this._layerVolumes = { ...volumes }

    // Apply the restored volumes
    const ALL_LAYERS: AudioLayerId[] = ['drone', 'chant', 'wind', 'bells', 'damru']
    ALL_LAYERS.forEach(layerId => {
      if (!this._isRunning || this._layerMuted[layerId]) return
      if (layerId === 'drone') {
        this.drone?.setVolume(volumes[layerId], 1.5)
      } else {
        const layer = this.fileLayerMap[layerId]
        if (layer?.isAvailable) {
          if (volumes[layerId] < 0.01) {
            layer.fadeOut(1.5)
          } else {
            layer.setVolume(volumes[layerId], 1.5)
          }
        }
      }
    })

    this._notify()
  }

  // ── Cleanup ────────────────────────────────────────────────────────────────

  destroy() {
    document.removeEventListener('visibilitychange', this._handleVisibility)
    this.drone?.destroy()
    Object.values(this.fileLayerMap).forEach(l => l?.destroy())
    this.fileLayerMap = {}
    this.ctx?.close().catch(() => {})
    this.ctx = null
    this.masterGain = null
    this._isInitialized = false
    this._isRunning = false
    this._notify()
  }
}

/** Singleton — import this everywhere instead of constructing a new engine. */
export const divineSoundEngine = new DivineSoundEngine()
