export function createPressSound() {
  let context: AudioContext | undefined
  let enabled = false
  return {
    async activate() {
      if (!window.AudioContext) return false
      try {
        context ??= new AudioContext()
        await context.resume()
        enabled = context.state === 'running'
      } catch {
        enabled = false
      }
      return enabled
    },
    mute() { enabled = false },
    knock(heavy = false) {
      if (!enabled || !context || context.state !== 'running') return
      const start = context.currentTime
      const tone = context.createOscillator()
      const envelope = context.createGain()
      const length = heavy ? .14 : .035
      tone.type = heavy ? 'sine' : 'triangle'
      tone.frequency.setValueAtTime(heavy ? 135 : 440, start)
      tone.frequency.exponentialRampToValueAtTime(heavy ? 48 : 175, start + length)
      envelope.gain.setValueAtTime(heavy ? .14 : .035, start)
      envelope.gain.exponentialRampToValueAtTime(.001, start + length)
      tone.connect(envelope).connect(context.destination)
      tone.start(start)
      tone.stop(start + length)
    },
    destroy() {
      enabled = false
      if (context && context.state !== 'closed') void context.close().catch(() => undefined)
    },
  }
}
