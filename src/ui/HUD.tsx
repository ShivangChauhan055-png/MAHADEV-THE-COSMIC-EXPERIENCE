import React from 'react'
import { useCosmicStore, CameraPreset } from '../store/useCosmicStore'
import { cosmicAudio } from '../utils/cosmicAudio'

export default function HUD() {
  const isLoaded = useCosmicStore((s) => s.isLoaded)
  const audioEnabled = useCosmicStore((s) => s.audioEnabled)
  const toggleAudio = useCosmicStore((s) => s.toggleAudio)
  const autoRotate = useCosmicStore((s) => s.autoRotate)
  const toggleAutoRotate = useCosmicStore((s) => s.toggleAutoRotate)
  const cameraPreset = useCosmicStore((s) => s.cameraPreset)
  const setCameraPreset = useCosmicStore((s) => s.setCameraPreset)
  const triggerResetCamera = useCosmicStore((s) => s.triggerResetCamera)
  const isMeditationMode = useCosmicStore((s) => s.isMeditationMode)
  const toggleMeditationMode = useCosmicStore((s) => s.toggleMeditationMode)

  const handleAudioToggle = () => {
    const nextState = !audioEnabled
    toggleAudio()
    cosmicAudio.toggle(nextState)
  }

  const presets: { id: CameraPreset; label: string }[] = [
    { id: 'fullBody', label: 'Full Body' },
    { id: 'face', label: 'Face Close-up' },
    { id: 'cosmic', label: 'Cosmic View' },
    { id: 'trishul', label: 'Trishul' },
    { id: 'linga', label: 'Shivalinga' },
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
            <span className="hud-sub">COSMIC EXPERIENCE • PHASE 3</span>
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

      {/* ── Bottom-Left NAAD Action ── */}
      <div className="hud-bottom-left">
        <button
          className={`hud-btn hud-naad-btn ${audioEnabled ? 'active' : ''}`}
          onClick={handleAudioToggle}
          title={audioEnabled ? 'Mute Divine Naad (136.1Hz Om Drone)' : 'Play Divine Naad (136.1Hz Om Drone)'}
          aria-label={audioEnabled ? 'Mute Divine Naad' : 'Play Divine Naad'}
        >
          <span className="hud-btn-icon hud-naad-om">ॐ</span>
          <span className="hud-btn-text">NAAD</span>
        </button>
      </div>

      {/* ── Bottom Controls ── */}
      <footer className="hud-bottom">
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
