/**
 * 人情往来 —— 送礼欠情的人情余额与阶段，纯数据从两个计数派生。
 *
 * 计数外部传入；不进协议存档。档位门槛 demo 自创。
 */
export interface FavorTier {
  id: string
  label: string
  min: number
}

export const FAVOR_TIERS: readonly FavorTier[] = [
  { id: 'debt', label: '欠情', min: -100 },
  { id: 'even', label: '清白', min: 0 },
  { id: 'kind', label: '有恩', min: 10 },
  { id: 'deep', label: '厚报', min: 30 },
] as const

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 人情余额：送礼加分、受人帮助减分 */
export function favorDelta(gifts: number, helps: number): number {
  return clean(gifts) - clean(helps)
}

const clampBalance = (v: number): number =>
  Number.isFinite(v) && Number.isInteger(v) ? v : 0

/** 余额落在哪档；坏输入退到 0 档 */
export function favorOf(balance: number): string {
  const b = clampBalance(balance)
  let tier = FAVOR_TIERS.find((t) => t.min <= 0)!
  for (const t of FAVOR_TIERS) if (b >= t.min) tier = t
  return tier.id
}

/** 是否欠人情 */
export function isIndebted(balance: number): boolean {
  return clampBalance(balance) < 0
}

/** 还清所需的人情分（非负） */
export function repayNeed(balance: number): number {
  return Math.max(0, -clampBalance(balance))
}

/** 一行可读 */
export function favorLine(balance: number): string {
  const tier = FAVOR_TIERS.find((t) => t.id === favorOf(balance))!
  return `${tier.label}（人情 ${clampBalance(balance)}）`
}
