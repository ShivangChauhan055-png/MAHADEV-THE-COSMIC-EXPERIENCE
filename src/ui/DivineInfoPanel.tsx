import React, { useEffect, useCallback } from 'react'
import { useCosmicStore } from '../store/useCosmicStore'
import { DIVINE_ELEMENTS, DivineElementId } from '../data/divineElements'

export default function DivineInfoPanel() {
  const activeElement = useCosmicStore((s) => s.activeElement)
  const isInfoPanelOpen = useCosmicStore((s) => s.isInfoPanelOpen)
  const closeInfoPanel = useCosmicStore((s) => s.closeInfoPanel)
  const setCameraPreset = useCosmicStore((s) => s.setCameraPreset)

  // Close with Escape key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isInfoPanelOpen) {
        closeInfoPanel()
      }
    },
    [isInfoPanelOpen, closeInfoPanel]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (!isInfoPanelOpen || !activeElement) return null

  const data = DIVINE_ELEMENTS[activeElement]
  if (!data) return null

  // Clean Focus View handler (aligns camera preset, prepped for Milestone 4)
  const handleFocusView = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (activeElement === 'trishul') {
      setCameraPreset('trishul')
    } else if (activeElement === 'linga') {
      setCameraPreset('linga')
    } else if (activeElement === 'trinetra' || activeElement === 'chandra') {
      setCameraPreset('face')
    } else if (activeElement === 'vasuki') {
      setCameraPreset('fullBody')
    }
  }

  return (
    <aside
      className="dip-container"
      role="dialog"
      aria-modal="false"
      aria-labelledby="dip-title"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="dip-card">
        {/* ── Header ── */}
        <header className="dip-header">
          <div className="dip-title-group">
            <span className="dip-sanskrit-tag">{data.sanskritName}</span>
            <h2 id="dip-title" className="dip-title">
              {data.title}
            </h2>
            <span className="dip-epithet">{data.epithet}</span>
          </div>

          <button
            className="dip-close-btn"
            onClick={closeInfoPanel}
            aria-label="Close information panel"
            title="Close (Esc)"
          >
            ✕
          </button>
        </header>

        {/* ── Scrollable Body ── */}
        <div className="dip-body">
          {/* Symbolism */}
          <section className="dip-section">
            <h3 className="dip-section-title">Spiritual Symbolism</h3>
            <ul className="dip-list">
              {data.symbolism.map((item, idx) => (
                <li key={idx} className="dip-list-item">
                  <span className="dip-bullet">✦</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Scriptural Meaning */}
          <section className="dip-section">
            <h3 className="dip-section-title">Scriptural Significance</h3>
            <p className="dip-prose">{data.scripturalMeaning}</p>
          </section>

          {/* Traditional Mantra */}
          <section className="dip-section dip-mantra-box">
            <div className="dip-mantra-header">
              <span className="dip-section-title dip-mantra-title">Traditional Mantra</span>
              <span className="dip-source-tag">{data.sourceReference}</span>
            </div>
            <p className="dip-sanskrit-verse">{data.traditionalMantra}</p>
            <p className="dip-mantra-translation">
              <em>"{data.mantraMeaning}"</em>
            </p>
          </section>
        </div>

        {/* ── Footer Actions ── */}
        <footer className="dip-footer">
          <button
            className="dip-btn-focus"
            onClick={handleFocusView}
            title="Focus camera onto this sacred attribute"
          >
            <span className="dip-btn-icon">◉</span>
            <span>Focus View</span>
          </button>

          <button className="dip-btn-dismiss" onClick={closeInfoPanel}>
            Dismiss
          </button>
        </footer>
      </div>
    </aside>
  )
}
