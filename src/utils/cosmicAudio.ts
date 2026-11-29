// Pure Web Audio meditative cosmic drone synthesizer (136.1 Hz - Cosmic Om frequency)
class CosmicAudioEngine {
  private ctx: AudioContext | null = null
  private gainNode: GainNode | null = null
  private isPlaying = false

  public toggle(enable: boolean) {
    if (enable) {
      this.start()
    } else {
      this.stop()
    }
  }

  private start() {
    if (this.isPlaying) return

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new AudioCtx()

      // Master gain
      this.gainNode = this.ctx.createGain()
      this.gainNode.gain.setValueAtTime(0.001, this.ctx.currentTime)
      this.gainNode.gain.exponentialRampToValueAtTime(0.18, this.ctx.currentTime + 3.0)
      this.gainNode.connect(this.ctx.destination)

      // Harmonics for 136.1 Hz (Cosmic Om)
      const freqs = [136.1, 272.2, 408.3, 68.05]
      const types: OscillatorType[] = ['sine', 'triangle', 'sine', 'sine']

      freqs.forEach((freq, idx) => {
        if (!this.ctx || !this.gainNode) return
        const osc = this.ctx.createOscillator()
        const oscGain = this.ctx.createGain()

        osc.type = types[idx]
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime)

        // Subtle slow detune modulation
        const lfo = this.ctx.createOscillator()
        const lfoGain = this.ctx.createGain()
        lfo.frequency.value = 0.15 + idx * 0.05
        lfoGain.gain.value = 1.2
        lfo.connect(osc.frequency)
        lfo.start()

        const baseGain = idx === 0 ? 0.4 : idx === 3 ? 0.35 : 0.15
        oscGain.gain.setValueAtTime(baseGain, this.ctx.currentTime)

        osc.connect(oscGain)
        oscGain.connect(this.gainNode)
        osc.start()
      })

      this.isPlaying = true
    } catch (e) {
      console.warn('AudioContext initialization deferred:', e)
    }
  }

  private stop() {
    if (!this.isPlaying || !this.ctx || !this.gainNode) return
    const now = this.ctx.currentTime
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now)
    this.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.5)

    setTimeout(() => {
      this.ctx?.close()
      this.ctx = null
      this.gainNode = null
      this.isPlaying = false
    }, 1600)
  }
}

export const cosmicAudio = new CosmicAudioEngine()
