import React, { useEffect, useState, useCallback, useRef } from 'react'
import { useCosmicStore } from '../store/useCosmicStore'
import { divineSoundEngine } from '../audio/DivineSoundEngine'

type BreathPhase = 'inhale' | 'hold' | 'exhale'

export default function MeditationOverlay() {
  const isMeditationMode = useCosmicStore((s) => s.isMeditationMode)
  const setMeditationMode = useCosmicStore((s) => s.setMeditationMode)
  const audioEnabled      = useCosmicStore((s) => s.audioEnabled)

  const [seconds, setSeconds] = useState(0)
  const [breathPhase, setBreathPhase] = useState<BreathPhase>('inhale')
  const timerRef = useRef<number | null>(null)
  const prevMeditationRef = useRef(false)

  const handleExit = useCallback(() => {
    setMeditationMode(false)
  }, [setMeditationMode])

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMeditationMode) handleExit()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMeditationMode, handleExit])

  // Apply / restore Meditation audio preset
  useEffect(() => {
    const entering = isMeditationMode && !prevMeditationRef.current
    const exiting  = !isMeditationMode && prevMeditationRef.current
    prevMeditationRef.current = isMeditationMode

    if (entering && audioEnabled && divineSoundEngine.isInitialized) {
      divineSoundEngine.saveAndApplyMeditationPreset()
    }
    if (exiting && audioEnabled && divineSoundEngine.isInitialized) {
      divineSoundEngine.restoreFromMeditationPreset()
    }
  }, [isMeditationMode, audioEnabled])

  // Duration timer & breath phase cycle
  useEffect(() => {
    if (!isMeditationMode) {
      setSeconds(0)
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }

    const startTime = Date.now()
    timerRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000)
      setSeconds(elapsed)

      // 10-second yogic breathing: 4s inhale, 2s hold, 4s exhale
      const cycleSec = elapsed % 10
      if (cycleSec < 4)       setBreathPhase('inhale')
      else if (cycleSec < 6)  setBreathPhase('hold')
      else                    setBreathPhase('exhale')
    }, 500)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isMeditationMode])

  if (!isMeditationMode) return null

  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  const formattedTime = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`

  const breathText = {
    inhale: { main: 'Breathe In',    sanskrit: 'श्वास ग्रहण' },
    hold:   { main: 'Hold Gently',   sanskrit: 'अन्तः कुम्भक' },
    exhale: { main: 'Breathe Out',   sanskrit: 'श्वास त्याग' },
  }[breathPhase]

  return (
    <div
      className="meditation-overlay"
      role="dialog"
      aria-label="Meditation Mode"
      aria-modal="true"
    >
      {/* ── Top Bar ── */}
      <header className="meditation-top">
        <div className="meditation-duration" title="Meditation Session Duration">
          <span className="meditation-duration-dot" />
          <span>Meditation • {formattedTime}</span>
        </div>

        <button
          className="meditation-exit-btn"
          onClick={handleExit}
          title="Exit Meditation Mode (Esc)"
          aria-label="Exit Meditation Mode"
        >
          <span className="meditation-exit-icon">✕</span>
          <span>Exit Meditation</span>
        </button>
      </header>

      {/* ── Central Sacred Breathing Guide ── */}
      <main className="meditation-center">
        <div className={`meditation-ring-outer ${breathPhase}`} />
        <div className={`meditation-ring-inner ${breathPhase}`} />

        <div className={`meditation-om-wrapper ${breathPhase}`}>
          <span className="meditation-om" aria-hidden="true">ॐ</span>
        </div>

        <div className="meditation-breath-box" aria-live="polite">
          <p className="meditation-breath-main">{breathText.main}</p>
          <p className="meditation-breath-sub">{breathText.sanskrit}</p>
        </div>
      </main>

      {/* ── Bottom Guidance ── */}
      <footer className="meditation-footer">
        <p className="meditation-mantra">
          चिदानन्दरूपः शिवोऽहम् शिवोऽहम्
        </p>
        <span className="meditation-subtext">
          "I am pure consciousness and bliss, I am Shiva, I am Shiva."
        </span>
      </footer>
    </div>
  )
}
