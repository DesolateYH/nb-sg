/**
 * 赏钱议价 —— 声望越高，交差时赏钱加成越多，纯数据。
 *
 * 声望与基础赏钱外部传入；不进协议存档。门槛与加成 demo 自创。
 */
export interface NegotiateTier {
  minRep: number
  bonusPct: number
}

export const NEGOTIATE_TIERS: readonly NegotiateTier[] = [
  { minRep: 0, bonusPct: 0 },
  { minRep: 30, bonusPct: 10 },
  { minRep: 80, bonusPct: 25 },
] as const

const cleanRep = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

const cleanBase = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 当前声望的加成百分比 */
export function negotiateRate(rep: number): number {
  const r = cleanRep(rep)
  let pct = 0
  for (const t of NEGOTIATE_TIERS) if (r >= t.minRep) pct = t.bonusPct
  return pct
}

/** 是否能加点钱 */
export function canNegotiate(rep: number): boolean {
  return negotiateRate(rep) > 0
}

/** 加成后的实得赏钱 */
export function negotiatePay(base: number, rep: number): number {
  const b = cleanBase(base)
  return b + Math.floor(b * negotiateRate(rep) / 100)
}

/** 一行可读 */
export function negotiateLine(base: number, rep: number): string {
  return `赏钱 ${cleanBase(base)} → ${negotiatePay(base, rep)}（加成 ${negotiateRate(rep)}%）`
}
