/**
 * 信任衰减 —— 久不往来信任也会淡，纯数据。
 *
 * ⚠ 周期与衰减量 demo 自创。不进协议存档。
 */
export const TRUST_DECAY = { period: 8000, amount: 3 } as const

const cleanCur = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0
const cleanTick = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0
const periods = (ticks: number): number => Math.floor(cleanTick(ticks) / TRUST_DECAY.period)

/** 经过 ticks 后的信任值，下限 0 */
export function decayedTrust(current: number, ticks: number): number {
  return Math.max(0, cleanCur(current) - periods(ticks) * TRUST_DECAY.amount)
}

/** 信任减少量 */
export function trustLoss(current: number, ticks: number): number {
  return cleanCur(current) - decayedTrust(current, ticks)
}

/** 是否信任已破（归零） */
export function isTrustBroken(current: number): boolean {
  return cleanCur(current) === 0
}

/** 一行可读 */
export function decayLine(current: number, ticks: number): string {
  return `信任 ${cleanCur(current)} → ${decayedTrust(current, ticks)}`
}
