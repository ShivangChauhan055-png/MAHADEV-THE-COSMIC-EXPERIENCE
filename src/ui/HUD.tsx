import React, { useCallback } from 'react'
import { useCosmicStore, CameraPreset } from '../store/useCosmicStore'
import { divineSoundEngine } from '../audio/DivineSoundEngine'

export default function HUD() {
  const isLoaded           = useCosmicStore((s) => s.isLoaded)
  const audioEnabled       = useCosmicStore((s) => s.audioEnabled)
  const toggleAudio        = useCosmicStore((s) => s.toggleAudio)
  const autoRotate         = useCosmicStore((s) => s.autoRotate)
  const toggleAutoRotate   = useCosmicStore((s) => s.toggleAutoRotate)
  const cameraPreset       = useCosmicStore((s) => s.cameraPreset)
  const setCameraPreset    = useCosmicStore((s) => s.setCameraPreset)
  const triggerResetCamera = useCosmicStore((s) => s.triggerResetCamera)
  const isMeditationMode   = useCosmicStore((s) => s.isMeditationMode)
  const toggleMeditationMode = useCosmicStore((s) => s.toggleMeditationMode)
  const isNaadPanelOpen    = useCosmicStore((s) => s.isNaadPanelOpen)
  const toggleNaadPanel    = useCosmicStore((s) => s.toggleNaadPanel)
  const audioPreset        = useCosmicStore((s) => s.audioPreset)
  const masterVolume       = useCosmicStore((s) => s.masterVolume)

  const handleAudioToggle = useCallback(async () => {
    const nextEnabled = !audioEnabled
    toggleAudio()

    // Also open the mixer panel when toggling audio on; keep it open if already open
    if (!isNaadPanelOpen) toggleNaadPanel()

    if (nextEnabled) {
      // First gesture — initialize engine if needed, then start
      if (!divineSoundEngine.isInitialized) {
        await divineSoundEngine.initialize()
        // Apply current store state to engine after init
        divineSoundEngine.setMasterVolume(masterVolume)
        divineSoundEngine.applyPreset(audioPreset)
      }
      divineSoundEngine.start()
    } else {
      divineSoundEngine.stop()
    }
  }, [audioEnabled, toggleAudio, isNaadPanelOpen, toggleNaadPanel, masterVolume, audioPreset])

  const presets: { id: CameraPreset; label: string }[] = [
    { id: 'fullBody', label: 'Full Body' },
    { id: 'face',     label: 'Face Close-up' },
    { id: 'cosmic',   label: 'Cosmic View' },
    { id: 'trishul',  label: 'Trishul' },
    { id: 'linga',    label: 'Shivalinga' },
  ]

  if (!isLoaded || isMeditationMode) return null

  return (
    <div className="hud-container">
      {/* ── Top Bar ── */}
      <header className="hud-top">
        <div className="hud-brand">
          <span className="hud-om">ॐ</span>
          <div>
            <h2 className="hud-title">MAHADEV</h2>
            <span className="hud-sub">THE COSMIC EXPERIENCE</span>
          </div>
        </div>

        <div className="hud-top-actions">
          <button
            className="hud-btn hud-meditation-btn"
            onClick={toggleMeditationMode}
            title="Enter Meditation Mode"
            aria-label="Enter Meditation Mode"
          >
            <span className="hud-btn-icon">🧘</span>
            <span className="hud-btn-text">Meditation</span>
          </button>
        </div>
      </header>

      {/* ── Bottom-Left ॐ NAAD Toggle + Panel Trigger ── */}
      <div className="hud-bottom-left" onPointerDown={(e) => e.stopPropagation()}>
        <button
          className={`hud-btn hud-naad-btn ${audioEnabled ? 'active' : ''} ${isNaadPanelOpen ? 'panel-open' : ''}`}
          onClick={handleAudioToggle}
          onContextMenu={(e) => { e.preventDefault(); toggleNaadPanel() }}
          title={audioEnabled
            ? 'Playing Divine Naad — Right-click or long-press to open mixer'
            : 'Play Divine Naad (136.1Hz Om Drone) — Right-click or long-press to open mixer'}
          aria-label={audioEnabled ? 'Mute Divine Naad' : 'Play Divine Naad'}
        >
          <span className="hud-btn-icon hud-naad-om">ॐ</span>
          <span className="hud-btn-text">NAAD</span>
        </button>

        {/* Open Mixer chevron button */}
        <button
          className={`naad-mixer-toggle ${isNaadPanelOpen ? 'active' : ''}`}
          onClick={(e) => { e.stopPropagation(); toggleNaadPanel() }}
          title={isNaadPanelOpen ? 'Close Audio Mixer' : 'Open Audio Mixer'}
          aria-label={isNaadPanelOpen ? 'Close Audio Mixer' : 'Open Audio Mixer'}
          aria-expanded={isNaadPanelOpen}
        >
          {isNaadPanelOpen ? '▾' : '▸'}
        </button>
      </div>

      {/* ── Bottom Controls ── */}
      <footer className="hud-bottom" onPointerDown={(e) => e.stopPropagation()}>
        <div className="hud-hint">
          <span>✦ Drag to explore 360° • Scroll to zoom • Select sacred elements</span>
        </div>

        <div className="hud-controls">
          <div className="hud-presets">
            {presets.map((p) => (
              <button
                key={p.id}
                className={`hud-pill ${cameraPreset === p.id ? 'active' : ''}`}
                onClick={() => setCameraPreset(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            className="hud-pill"
            onClick={triggerResetCamera}
            title="Reset camera to default hero composition"
          >
            ↺ Reset View
          </button>

          <button
            className={`hud-pill ${autoRotate ? 'active' : ''}`}
            onClick={toggleAutoRotate}
            title="Toggle Celestial Auto-Rotation"
          >
            {autoRotate ? 'Orbit: Active' : 'Orbit: Paused'}
          </button>
        </div>
      </footer>
    </div>
  )
}
