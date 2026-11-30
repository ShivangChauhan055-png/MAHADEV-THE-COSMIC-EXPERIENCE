import React, { useCallback, useEffect, useState } from 'react'
import { useCosmicStore } from '../store/useCosmicStore'
import { divineSoundEngine } from '../audio/DivineSoundEngine'
import {
  AudioLayerId,
  AudioPresetId,
  LAYER_LABELS,
  LAYER_ICONS,
} from '../audio/audioPresets'

const LAYER_ORDER: AudioLayerId[] = ['drone', 'chant', 'wind', 'bells', 'damru']
const PRESETS: { id: AudioPresetId; label: string; icon: string }[] = [
  { id: 'cosmic',     label: 'Cosmic',     icon: '✦' },
  { id: 'meditation', label: 'Dhyan',      icon: 'ॐ' },
  { id: 'temple',     label: 'Temple',     icon: '🔔' },
]

export default function NaadPanel() {
  const isNaadPanelOpen  = useCosmicStore((s) => s.isNaadPanelOpen)
  const audioEnabled     = useCosmicStore((s) => s.audioEnabled)
  const audioPreset      = useCosmicStore((s) => s.audioPreset)
  const masterVolume     = useCosmicStore((s) => s.masterVolume)
  const layerVolumes     = useCosmicStore((s) => s.layerVolumes)
  const layerMuted       = useCosmicStore((s) => s.layerMuted)
  const setAudioPreset   = useCosmicStore((s) => s.setAudioPreset)
  const setMasterVolume  = useCosmicStore((s) => s.setMasterVolume)
  const setLayerVolume   = useCosmicStore((s) => s.setLayerVolume)
  const toggleLayerMute  = useCosmicStore((s) => s.toggleLayerMute)

  // Availability is read directly from the engine (not Zustand) to stay fresh
  const [availability, setAvailability] = useState<Record<AudioLayerId, boolean>>({
    drone: true, chant: false, wind: false, bells: false, damru: false,
  })

  useEffect(() => {
    const update = () => {
      setAvailability({
        drone: divineSoundEngine.isLayerAvailable('drone'),
        chant: divineSoundEngine.isLayerAvailable('chant'),
        wind:  divineSoundEngine.isLayerAvailable('wind'),
        bells: divineSoundEngine.isLayerAvailable('bells'),
        damru: divineSoundEngine.isLayerAvailable('damru'),
      })
    }
    const unsubscribe = divineSoundEngine.subscribe(update)
    update()
    return () => {
      unsubscribe()
    }
  }, [])

  const handlePreset = useCallback((id: AudioPresetId) => {
    setAudioPreset(id)
    if (audioEnabled) {
      divineSoundEngine.applyPreset(id)
    }
  }, [setAudioPreset, audioEnabled])

  const handleMasterVolume = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value)
    setMasterVolume(v)
    if (audioEnabled) divineSoundEngine.setMasterVolume(v)
  }, [setMasterVolume, audioEnabled])

  const handleLayerVolume = useCallback((id: AudioLayerId, e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value)
    setLayerVolume(id, v)
    if (audioEnabled) divineSoundEngine.setLayerVolume(id, v)
  }, [setLayerVolume, audioEnabled])

  const handleLayerMute = useCallback((id: AudioLayerId) => {
    toggleLayerMute(id)
    if (audioEnabled) divineSoundEngine.toggleLayerMute(id)
  }, [toggleLayerMute, audioEnabled])

  if (!isNaadPanelOpen) return null

  return (
    <aside
      className="naad-panel"
      role="dialog"
      aria-label="ॐ NAAD Audio Controls"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {/* ── Header ── */}
      <header className="naad-header">
        <div className="naad-header-row">
          <span className="naad-om">ॐ</span>
          <div className="naad-title-group">
            <h3 className="naad-title">NAAD</h3>
            <span className="naad-subtitle">Divine Audio Experience</span>
          </div>
        </div>
        {!audioEnabled && (
          <div className="naad-inactive-row">
            <span className="naad-inactive-badge">Tap ॐ NAAD to activate audio</span>
          </div>
        )}
      </header>

      {/* ── Preset Pills ── */}
      <div className="naad-presets">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            className={`naad-preset-pill ${audioPreset === p.id ? 'active' : ''}`}
            onClick={() => handlePreset(p.id)}
            title={`Apply ${p.label} audio preset`}
          >
            <span className="naad-preset-icon">{p.icon}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      {/* ── Master Volume ── */}
      <div className="naad-master-row">
        <span className="naad-master-label">Master</span>
        <input
          type="range"
          className="naad-slider naad-master-slider"
          min={0} max={1} step={0.01}
          value={masterVolume}
          onChange={handleMasterVolume}
          aria-label="Master volume"
        />
        <span className="naad-vol-pct">{Math.round(masterVolume * 100)}%</span>
      </div>

      <div className="naad-divider" />

      {/* ── Layer Controls ── */}
      <div className="naad-layers">
        {LAYER_ORDER.map((id) => {
          const available = availability[id]
          const muted = layerMuted[id]
          const vol = layerVolumes[id]

          return (
            <div
              key={id}
              className={`naad-layer-row ${!available ? 'unavailable' : ''} ${muted ? 'muted' : ''}`}
            >
              {/* Icon */}
              <span className="naad-layer-icon" aria-hidden="true">
                {LAYER_ICONS[id]}
              </span>

              {/* Label + availability */}
              <div className="naad-layer-info">
                <span className="naad-layer-name">{LAYER_LABELS[id]}</span>
                {!available && (
                  <span className="naad-layer-unavail" title="Audio file not found in public/audio/">
                    unavailable
                  </span>
                )}
              </div>

              {/* Volume slider */}
              <input
                type="range"
                className="naad-slider naad-layer-slider"
                min={0} max={1} step={0.01}
                value={vol}
                disabled={!available || muted}
                onChange={(e) => handleLayerVolume(id, e)}
                aria-label={`${LAYER_LABELS[id]} volume`}
              />

              {/* Mute toggle */}
              <button
                className={`naad-mute-btn ${muted ? 'muted' : ''}`}
                onClick={() => handleLayerMute(id)}
                disabled={!available}
                title={muted ? 'Unmute' : 'Mute'}
                aria-label={`${muted ? 'Unmute' : 'Mute'} ${LAYER_LABELS[id]}`}
                aria-pressed={muted}
              >
                {muted ? '🔇' : '🔊'}
              </button>
            </div>
          )
        })}
      </div>

      {/* ── Footer note ── */}
      <footer className="naad-footer">
        <p className="naad-footer-note">
          {Object.values(availability).some((a) => !a) ? (
            <>
              Layers marked <em>unavailable</em> will activate once their audio files are placed in{' '}
              <code>public/audio/</code>.
            </>
          ) : (
            <>Sacred harmonic blend of authentic chanting, Himalayan wind, temple resonance, and 136.1 Hz drone.</>
          )}
        </p>
      </footer>
    </aside>
  )
}
