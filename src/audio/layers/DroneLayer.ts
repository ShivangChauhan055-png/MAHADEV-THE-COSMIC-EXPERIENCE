/**
 * DroneLayer — 136.1 Hz Cosmic Om synthesizer.
 *
 * Exact oscillator frequencies, harmonic ratios, detune LFO depths and
 * base gain values are preserved verbatim from the original cosmicAudio.ts.
 * This layer controls only its own GainNode; the shared AudioContext and
 * master GainNode live in DivineSoundEngine.
 */

export class DroneLayer {
  private oscillators: OscillatorNode[] = []
  private lfos: OscillatorNode[] = []
  private layerGain: GainNode
  private ctx: AudioContext
  private _isActive = false

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx
    this.layerGain = ctx.createGain()
    this.layerGain.gain.value = 0 // starts silent; volume set by engine
    this.layerGain.connect(destination)
  }

  get isActive() {
    return this._isActive
  }

  /** Start oscillators. Safe to call only once per instance. */
  start() {
    if (this._isActive) return
    this._isActive = true

    // ── Exact values from original cosmicAudio.ts ──────────────────────────
    const freqs: number[] = [136.1, 272.2, 408.3, 68.05]
    const types: OscillatorType[] = ['sine', 'triangle', 'sine', 'sine']
    const baseGains: number[] = [0.4, 0.15, 0.15, 0.35]
    // LFO: freq = 0.15 + idx * 0.05 Hz, depth = ±1.2 cents
    const lfoFreqs: number[] = [0.15, 0.20, 0.25, 0.30]
    const lfoDepth = 1.2
    // ───────────────────────────────────────────────────────────────────────

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator()
      const oscGain = this.ctx.createGain()

      osc.type = types[idx]
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime)
      oscGain.gain.setValueAtTime(baseGains[idx], this.ctx.currentTime)

      // Subtle detune LFO (identical to original)
      const lfo = this.ctx.createOscillator()
      const lfoGain = this.ctx.createGain()
      lfo.frequency.value = lfoFreqs[idx]
      lfoGain.gain.value = lfoDepth
      lfo.connect(lfoGain)
      lfoGain.connect(osc.frequency)
      lfo.start()

      osc.connect(oscGain)
      oscGain.connect(this.layerGain)
      osc.start()

      this.oscillators.push(osc)
      this.lfos.push(lfo)
    })
  }

  /**
   * Fade the layer gain to `targetVolume` over `duration` seconds.
   * Volume is the layer's contribution — master gain lives upstream.
   */
  setVolume(targetVolume: number, duration = 0.05) {
    const now = this.ctx.currentTime
    const safeTarget = Math.max(0.0001, targetVolume)
    this.layerGain.gain.cancelScheduledValues(now)
    this.layerGain.gain.setValueAtTime(this.layerGain.gain.value, now)
    if (duration <= 0.05) {
      this.layerGain.gain.linearRampToValueAtTime(safeTarget, now + 0.05)
    } else {
      this.layerGain.gain.exponentialRampToValueAtTime(safeTarget, now + duration)
    }
  }

  /** Fade in from silence using original 3-second ramp. */
  fadeIn(targetVolume: number) {
    const now = this.ctx.currentTime
    this.layerGain.gain.cancelScheduledValues(now)
    this.layerGain.gain.setValueAtTime(0.0001, now)
    this.layerGain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, targetVolume),
      now + 3.0  // matches original 3.0s ramp
    )
  }

  /** Fade to silence. Does NOT stop oscillators or close context. */
  fadeOut(duration = 1.5) {
    const now = this.ctx.currentTime
    this.layerGain.gain.cancelScheduledValues(now)
    this.layerGain.gain.setValueAtTime(this.layerGain.gain.value, now)
    this.layerGain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  }

  /** Hard stop — call only when AudioContext is being closed. */
  destroy() {
    this.oscillators.forEach(o => { try { o.stop(); o.disconnect() } catch { /* ignore */ } })
    this.lfos.forEach(l => { try { l.stop(); l.disconnect() } catch { /* ignore */ } })
    this.layerGain.disconnect()
    this.oscillators = []
    this.lfos = []
    this._isActive = false
  }
}
