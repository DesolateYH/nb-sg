/**
 * 羁绊衰减 —— 久不往来，交情会慢慢淡，纯数据。
 *
 * ⚠ 周期与衰减量 demo 自创。不进协议存档。
 */
export const DECAY = { period: 5000, amount: 2 } as const

const cleanCur = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0
const cleanTick = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 衰减周期 */
export function decayPeriod(): number {
  return DECAY.period
}

/** 每期衰减量 */
export function decayRate(): number {
  return DECAY.amount
}

/** 经过 ticks 后的羁绊值，下限 0 */
export function decayedBond(current: number, ticks: number): number {
  const periods = Math.floor(cleanTick(ticks) / DECAY.period)
  return Math.max(0, cleanCur(current) - periods * DECAY.amount)
}

/** 是否已淡到 0 */
export function isFaded(current: number): boolean {
  return cleanCur(current) === 0
}

/** 一行可读 */
export function decayLine(current: number, ticks: number): string {
  return `羁绊 ${cleanCur(current)} → ${decayedBond(current, ticks)}`
}
