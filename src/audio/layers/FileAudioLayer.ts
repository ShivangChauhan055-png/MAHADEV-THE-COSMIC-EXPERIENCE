/**
 * FileAudioLayer — Base class for all file-based audio layers.
 *
 * Handles:
 * - Async audio file loading with fetch + decodeAudioData
 * - Seamless looping via AudioBufferSourceNode recreation
 * - Smooth gain fading (fadeIn / fadeOut / setVolume)
 * - Availability flag: if the asset file is missing, the layer is marked
 *   unavailable and all methods become no-ops
 * - Controlled interval scheduling for one-shot sounds (bells, damru)
 *   with cooldown protection to prevent overlapping
 */

export interface FileLayerOptions {
  /** Path relative to public/ root e.g. '/audio/himalayan-wind.mp3' */
  src: string
  /** Whether this layer loops continuously */
  loop: boolean
  /** Initial volume (0–1) before any preset is applied */
  defaultVolume: number
  /**
   * For non-looping one-shot layers: minimum seconds between consecutive
   * triggers. Undefined means the layer is a continuous loop.
   */
  minIntervalSec?: number
  /**
   * For one-shot layers: maximum seconds between triggers.
   */
  maxIntervalSec?: number
}

export class FileAudioLayer {
  protected ctx: AudioContext
  protected destination: AudioNode
  protected layerGain: GainNode
  protected buffer: AudioBuffer | null = null
  protected source: AudioBufferSourceNode | null = null
  protected options: FileLayerOptions

  private _isAvailable = false
  private _isLoaded = false
  private _isFadingOut = false
  private _schedulerTimer: ReturnType<typeof setTimeout> | null = null
  private _lastTriggerTime = 0
  private _loadPromise: Promise<void> | null = null

  constructor(ctx: AudioContext, destination: AudioNode, options: FileLayerOptions) {
    this.ctx = ctx
    this.destination = destination
    this.options = options

    this.layerGain = ctx.createGain()
    this.layerGain.gain.value = 0
    this.layerGain.connect(destination)
  }

  get isAvailable() { return this._isAvailable }
  get isLoaded() { return this._isLoaded }

  /** Attempt to load the audio file. Resolves regardless of success. */
  async load(): Promise<void> {
    if (this._loadPromise) return this._loadPromise
    this._loadPromise = this._doLoad()
    return this._loadPromise
  }

  private async _doLoad(): Promise<void> {
    try {
      const response = await fetch(this.options.src)
      if (!response.ok) {
        console.info(`[DivineSoundEngine] Layer "${this.options.src}" returned HTTP ${response.status} — marked unavailable.`)
        this._isAvailable = false
        return
      }

      const arrayBuffer = await response.arrayBuffer()
      this.buffer = await this.ctx.decodeAudioData(arrayBuffer)
      this._isAvailable = true
      this._isLoaded = true
    } catch (err) {
      console.info(`[DivineSoundEngine] Layer "${this.options.src}" failed to load — marked unavailable.`, err)
      this._isAvailable = false
    }
  }

  /** Start continuous looping or begin the interval scheduler for one-shots. */
  play() {
    if (!this._isAvailable || !this.buffer) return

    if (this.options.loop) {
      this._startLoop()
    } else {
      this._scheduleNextOneShot(true)
    }
  }

  private _startLoop() {
    if (this.source) return // already playing
    const src = this.ctx.createBufferSource()
    src.buffer = this.buffer!
    src.loop = true
    src.connect(this.layerGain)
    src.start(0)
    this.source = src
  }

  private _scheduleNextOneShot(isFirst = false) {
    if (!this._isAvailable || !this.buffer) return
    this._clearScheduler()

    const min = (this.options.minIntervalSec ?? 20) * 1000
    const max = (this.options.maxIntervalSec ?? 60) * 1000
    // On first trigger after activation, start with a pleasant gentle lead-in delay
    const delay = isFirst
      ? Math.max(2500, Math.min(min, 5000 + Math.random() * 3000))
      : min + Math.random() * (max - min)

    this._schedulerTimer = setTimeout(() => {
      this._triggerOneShot()
    }, delay)
  }

  private _triggerOneShot() {
    if (!this._isAvailable || !this.buffer || this._isFadingOut) return

    // Check current gain — only play if layer is audible
    if (this.layerGain.gain.value < 0.01) {
      this._scheduleNextOneShot(false)
      return
    }

    // Cooldown: never re-trigger within 70% of buffer duration
    const now = performance.now()
    const cooldown = this.buffer.duration * 1000 * 0.7
    if (now - this._lastTriggerTime < cooldown) {
      this._scheduleNextOneShot(false)
      return
    }
    this._lastTriggerTime = now

    const src = this.ctx.createBufferSource()
    src.buffer = this.buffer!
    src.loop = false
    src.connect(this.layerGain)
    src.start(0)
    src.onended = () => {
      src.disconnect()
      this._scheduleNextOneShot(false)
    }
  }

  /** Fade in and start playing if not already. */
  fadeIn(targetVolume: number, duration = 2.5) {
    if (!this._isAvailable) return
    this._isFadingOut = false
    this.play()
    const now = this.ctx.currentTime
    const safe = Math.max(0.0001, targetVolume)
    this.layerGain.gain.cancelScheduledValues(now)
    this.layerGain.gain.setValueAtTime(Math.max(0.0001, this.layerGain.gain.value), now)
    this.layerGain.gain.exponentialRampToValueAtTime(safe, now + duration)
  }

  /** Smooth fade to silence. Clears interval scheduler for one-shots. */
  fadeOut(duration = 1.5) {
    if (!this._isAvailable) return
    this._isFadingOut = true
    this._clearScheduler()
    const now = this.ctx.currentTime
    this.layerGain.gain.cancelScheduledValues(now)
    this.layerGain.gain.setValueAtTime(Math.max(0.0001, this.layerGain.gain.value), now)
    this.layerGain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  }

  /** Set gain immediately (or over a short ramp). */
  setVolume(targetVolume: number, duration = 0.1) {
    if (!this._isAvailable) return
    if (targetVolume > 0.01) {
      this._isFadingOut = false
      if (this.options.loop) {
        if (!this.source) this._startLoop()
      } else {
        if (!this._schedulerTimer) this._scheduleNextOneShot(true)
      }
    }
    const now = this.ctx.currentTime
    const safe = Math.max(0.0001, targetVolume)
    this.layerGain.gain.cancelScheduledValues(now)
    this.layerGain.gain.setValueAtTime(Math.max(0.0001, this.layerGain.gain.value), now)
    this.layerGain.gain.exponentialRampToValueAtTime(safe, now + duration)
  }

  getCurrentVolume(): number {
    return this.layerGain.gain.value
  }

  stop() {
    this._clearScheduler()
    if (this.source) {
      try { this.source.stop(); this.source.disconnect() } catch { /* ignore */ }
      this.source = null
    }
  }

  private _clearScheduler() {
    if (this._schedulerTimer !== null) {
      clearTimeout(this._schedulerTimer)
      this._schedulerTimer = null
    }
  }

  destroy() {
    this.stop()
    this.layerGain.disconnect()
  }
}
