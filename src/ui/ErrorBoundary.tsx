import React, { Component, ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[Mahadev Cosmic Experience] Uncaught runtime error:', error, errorInfo)
  }

  private handleReload = () => {
    window.location.reload()
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#04020a',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            textAlign: 'center',
            zIndex: 9999,
            fontFamily: "'Cinzel', serif",
          }}
        >
          <div
            style={{
              fontSize: '3.5rem',
              color: '#d4af37',
              textShadow: '0 0 20px rgba(212, 175, 55, 0.6)',
              marginBottom: '1rem',
            }}
          >
            ॐ
          </div>
          <h1
            style={{
              fontSize: '1.4rem',
              letterSpacing: '0.2em',
              marginBottom: '0.6rem',
              fontWeight: 700,
            }}
          >
            MAHADEV — THE COSMIC EXPERIENCE
          </h1>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'rgba(255, 255, 255, 0.65)',
              maxWidth: '480px',
              lineHeight: 1.6,
              marginBottom: '1.8rem',
              letterSpacing: '0.05em',
            }}
          >
            The 3D WebGL cosmic environment encountered an unexpected graphics limitation on this device.
          </p>
          <button
            onClick={this.handleReload}
            style={{
              background: 'rgba(212, 175, 55, 0.15)',
              border: '1px solid #d4af37',
              color: '#fff',
              fontFamily: "'Cinzel', serif",
              fontSize: '0.75rem',
              letterSpacing: '0.15em',
              padding: '0.6rem 1.8rem',
              borderRadius: '999px',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
            }}
          >
            ↺ Re-enter Cosmic Experience
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
