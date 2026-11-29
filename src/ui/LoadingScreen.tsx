import { useEffect, useMemo, useRef, useState } from 'react'
import { useCosmicStore } from '../store/useCosmicStore'

// ─── Deterministic star data (memoised so positions never re-randomise) ───────
interface StarDot {
  id: number
  left: string
  top: string
  dur: string
  delay: string
  size: number
  baseOpacity: number
}

function makeStars(count: number): StarDot[] {
  // Seeded fake random so server/client match (simple LCG)
  let s = 42
  const rand = () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff }

  return Array.from({ length: count }, (_, i) => ({
    id:          i,
    left:        `${rand() * 100}%`,
    top:         `${rand() * 100}%`,
    dur:         `${1.2 + rand() * 2.8}s`,
    delay:       `${rand() * 3}s`,
    size:        1 + rand() * 1.5,
    baseOpacity: 0.25 + rand() * 0.65,
  }))
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function LoadingScreen() {
  const setLoaded  = useCosmicStore((s) => s.setLoaded)
  const setProgRaw = useCosmicStore((s) => s.setLoadingProgress)

  const [progress, setProgress] = useState(0)
  const [fadeOut,  setFadeOut]  = useState(false)
  const [mounted,  setMounted]  = useState(true)

  const rafRef  = useRef<number>(0)
  const startTs = useRef<number | null>(null)

  // Animate progress bar over ~2.8 s then fade out
  useEffect(() => {
    const DURATION = 2800 // ms

    const tick = (now: number) => {
      if (!startTs.current) startTs.current = now
      const elapsed = now - startTs.current
      const t       = Math.min(elapsed / DURATION, 1)

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3)
      const pct   = Math.round(eased * 100)

      setProgress(pct)
      setProgRaw(pct)

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        // Hold a beat, then initiate cinematic reveal & fade out
        setTimeout(() => {
          setFadeOut(true)
          setLoaded(true)
        }, 300)
        setTimeout(() => {
          setMounted(false)
        }, 1500)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [setLoaded, setProgRaw])

  const stars = useMemo(() => makeStars(60), [])

  if (!mounted) return null

  const title = 'MAHADEV'

  return (
    <div className={`loading-screen${fadeOut ? ' fade-out' : ''}`}>

      {/* ── Decorative CSS star-field ── */}
      {stars.map((st) => (
        <div
          key={st.id}
          className="ls-bg-star"
          style={{
            left:        st.left,
            top:         st.top,
            width:       `${st.size}px`,
            height:      `${st.size}px`,
            '--dur':     st.dur,
            '--delay':   st.delay,
            '--base-opacity': st.baseOpacity,
          } as React.CSSProperties}
        />
      ))}

      {/* ── Pulsing cosmic rings (decorative) ── */}
      {[220, 320, 440].map((size, i) => (
        <div
          key={i}
          className="ls-cosmic-ring"
          style={{
            width:            `${size}px`,
            height:           `${size}px`,
            animationDelay:   `${i * 0.8}s`,
            animationDuration:'4s',
          }}
        />
      ))}

      {/* ── Main content ── */}
      <div className="ls-content">

        {/* Om symbol */}
        <div className="ls-om" aria-label="Om">ॐ</div>

        {/* Vertical divider */}
        <div className="ls-divider" />

        {/* Title */}
        <h1 className="ls-title" aria-label="MAHADEV">
          {title.split('').map((ch, i) => (
            <span
              key={i}
              className="letter"
              style={{ animationDelay: `${0.5 + i * 0.08}s` }}
            >
              {ch}
            </span>
          ))}
        </h1>

        {/* Subtitle */}
        <p className="ls-subtitle">THE COSMIC EXPERIENCE</p>

        {/* Progress */}
        <div className="ls-progress-area">
          <div className="ls-progress-track">
            <div
              className="ls-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="ls-progress-pct">{progress}%</span>
        </div>

        {/* Mantra */}
        <p className="ls-mantra">ॐ नमः शिवाय</p>
      </div>
    </div>
  )
}
