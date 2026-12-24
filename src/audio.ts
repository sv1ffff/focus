let ctx: AudioContext | null = null

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctor) return null
      ctx = new Ctor()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq: number, delay: number, dur: number, peak = 0.1, type: OscillatorType = 'sine') {
  const c = audio()
  if (!c) return
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.type = type
  osc.frequency.value = freq
  osc.connect(gain)
  gain.connect(c.destination)
  const t0 = c.currentTime + delay
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

export function unlockAudio() {
  audio()
}

export function playStart() {
  tone(523.25, 0, 0.32, 0.08)
  tone(783.99, 0.13, 0.42, 0.07)
}

export function playEnd() {
  tone(659.25, 0, 0.45, 0.09)
  tone(523.25, 0.17, 0.55, 0.085)
  tone(392.0, 0.36, 0.9, 0.075)
}
