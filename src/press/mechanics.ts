export const fullTurn = Math.PI * 2
export const turnDuration = 2450
export const impression = 0.53
export const phases = ['ready', 'inking', 'pressing', 'feeding', 'printed'] as const
export type Phase = typeof phases[number]

export function phaseAt(progress: number): Phase {
  if (progress === 0) return 'ready'
  if (progress < 0.31) return 'inking'
  if (progress < impression) return 'pressing'
  if (progress < 1) return 'feeding'
  return 'printed'
}

export const clamp = (value: number) => Math.min(1, Math.max(0, value))
const ease = (value: number) => value * value * (3 - 2 * value)

export function paperOffset(progress: number) {
  const travel = progress < impression ? progress / impression : (1 - progress) / (1 - impression)
  return -72 * ease(clamp(travel))
}

export function angleDelta(previous: number, next: number) {
  return ((next - previous + Math.PI + fullTurn) % fullTurn) - Math.PI
}
