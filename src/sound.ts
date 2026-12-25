// All sounds are generated locally, after a user gesture.
export class StreetSound {
  private ctx?: AudioContext
  private master?: GainNode
  private noise?: AudioBuffer
  enabled = false

  toggle() {
    if (!window.AudioContext) return false
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext())
      const bus = (this.master = ctx.createGain())
      bus.gain.value = 0
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -14
      bus.connect(limiter).connect(ctx.destination)
      this.noise = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
      const samples = this.noise.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      // Two independent bands of river wash, drifting at different rates.
      for (const [frequency, rate, level, pan] of [
        [280, 0.071, 0.046, -0.45],
        [930, 0.11, 0.014, 0.55],
      ]) {
        const source = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter()
        const gain = ctx.createGain(),
          stereo = ctx.createStereoPanner()
        source.buffer = this.noise
        source.loop = true
        filter.type = 'bandpass'
        filter.frequency.value = frequency
        gain.gain.value = level
        stereo.pan.value = pan
        const tide = ctx.createOscillator(),
          depth = ctx.createGain()
        tide.frequency.value = rate
        depth.gain.value = level * 0.48
        tide.connect(depth).connect(gain.gain)
        source.connect(filter).connect(gain).connect(stereo).connect(bus)
        tide.start()
        source.start(0, rate * 30)
      }
    }
    this.enabled = !this.enabled
    this.master!.gain.setTargetAtTime(this.enabled ? 0.8 : 0, this.ctx.currentTime, 0.04)
    if (this.enabled) {
      this.ctx.resume()
      this.effect('ice')
    } else
      setTimeout(() => {
        if (!this.enabled) this.ctx?.suspend()
      }, 250)
    return this.enabled
  }

  suspend(hidden: boolean) {
    if (!this.enabled) return
    if (hidden) this.ctx?.suspend()
    else this.ctx?.resume()
  }

  effect(which: 'drop' | 'ice' | 'swirl' | 'steel' | 'pour' | 'fire') {
    if (!this.enabled || !this.ctx || !this.master || document.hidden) return
    const c = this.ctx,
      bus = this.master,
      now = c.currentTime
    const splash = which === 'pour' || which === 'fire' || which === 'swirl'
    const duration = splash ? 1.1 : 0.085
    const source = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      volume = c.createGain()
    source.buffer = this.noise!
    filter.type = 'bandpass'
    filter.frequency.value = which === 'fire' ? 250 : which === 'pour' ? 1750 : 790
    filter.frequency.exponentialRampToValueAtTime(which === 'fire' ? 950 : 380, now + duration)
    volume.gain.setValueAtTime(0, now)
    volume.gain.linearRampToValueAtTime(splash ? 0.13 : 0.19, now + (splash ? 0.14 : 0.004))
    volume.gain.linearRampToValueAtTime(0, now + duration)
    source.connect(filter).connect(volume).connect(bus)
    source.start(now, Math.random() * 4, duration)
    if (which === 'fire') return
    // A drop is a short rising bubble; glass and steel ring at inharmonic frequencies.
    const water = which === 'drop' || which === 'pour'
    const taps =
      which === 'swirl'
        ? [0, 0.16, 0.38, 0.65, 0.96]
        : which === 'ice'
          ? [0, 0.087, 0.23]
          : which === 'pour'
            ? [0.16, 0.28, 0.48, 0.54, 0.74, 0.87]
            : [0]
    for (const delay of taps) {
      const at = now + delay
      const pitch = (water ? 480 : which === 'steel' ? 730 : 1220) * (0.91 + Math.random() * 0.18)
      for (const partial of water ? [1, 1.63] : [1, 1.47, 2.71]) {
        const osc = c.createOscillator(),
          gain = c.createGain()
        const decay = (water ? 0.114 : 0.31) / partial
        osc.frequency.setValueAtTime(pitch * partial, at)
        if (water) osc.frequency.exponentialRampToValueAtTime(pitch * partial * 1.72, at + 0.062)
        gain.gain.setValueAtTime(0, at)
        gain.gain.linearRampToValueAtTime((which === 'drop' ? 0.12 : 0.052) / partial, at + 0.002)
        gain.gain.exponentialRampToValueAtTime(0.00001, at + decay)
        osc.connect(gain).connect(bus)
        osc.start(at)
        osc.stop(at + decay)
      }
    }
  }
}
