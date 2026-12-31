export type SoundName = 'flip' | 'match' | 'mismatch' | 'win' | 'click'

let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null

  if (!audioContext) {
    const Ctor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    audioContext = new Ctor()
  }

  if (audioContext.state === 'suspended') {
    void audioContext.resume()
  }

  return audioContext
}

interface ToneOptions {
  frequency: number
  glideTo?: number
  duration: number
  delay?: number
  type?: OscillatorType
  volume?: number
}

function playTone(
  ctx: AudioContext,
  { frequency, glideTo, duration, delay = 0, type = 'sine', volume = 0.08 }: ToneOptions,
) {
  const start = ctx.currentTime + delay
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()

  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  if (glideTo) {
    oscillator.frequency.exponentialRampToValueAtTime(glideTo, start + duration)
  }

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.05)
}

export function playSound(name: SoundName) {
  const ctx = getAudioContext()
  if (!ctx) return

  switch (name) {
    case 'flip':
      playTone(ctx, { frequency: 520, glideTo: 780, duration: 0.09, type: 'triangle', volume: 0.07 })
      break
    case 'match':
      playTone(ctx, { frequency: 660, duration: 0.16, type: 'sine', volume: 0.09 })
      playTone(ctx, { frequency: 990, duration: 0.22, delay: 0.08, type: 'sine', volume: 0.075 })
      break
    case 'mismatch':
      playTone(ctx, { frequency: 250, glideTo: 150, duration: 0.2, type: 'triangle', volume: 0.06 })
      break
    case 'win':
      ;[523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        playTone(ctx, {
          frequency,
          duration: 0.3,
          delay: index * 0.1,
          type: 'triangle',
          volume: 0.075,
        })
      })
      playTone(ctx, { frequency: 1318.5, duration: 0.5, delay: 0.4, type: 'sine', volume: 0.05 })
      break
    case 'click':
      playTone(ctx, { frequency: 380, glideTo: 300, duration: 0.05, type: 'square', volume: 0.035 })
      break
  }
}
