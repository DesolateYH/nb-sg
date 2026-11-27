/**
 * 悬赏委托 —— 从 BOUNTIES 现算一张「委托板」，按等级过滤难度。
 *
 * 不改 BOUNTIES 任何权威数值，只读它派生视图；纯数据、不进协议存档。
 * 难度分档 demo 自创。
 */
import { BOUNTIES, isBountyId, type BountyId } from '../bounty'

export interface Commission {
  id: BountyId
  title: string
  kind: 'mob' | 'item'
  need: number
  level: number
  wuzhu: number
  exp: number
}

export const COMMISSIONS: readonly Commission[] = Object.values(BOUNTIES).map((b) => ({
  id: b.id,
  title: b.title,
  kind: b.kind,
  need: b.need,
  level: b.level,
  wuzhu: b.wuzhu,
  exp: b.exp,
}))

const BY_ID = new Map<string, Commission>(COMMISSIONS.map((c) => [c.id, c]))

const find = (id: unknown): Commission | null => {
  if (!isBountyId(id)) return null
  const c = BY_ID.get(id as BountyId)
  return c ? { ...c } : null
}

/** 按 id 取委托（副本），未知给 null */
export function commissionOf(id: unknown): Commission | null {
  return find(id)
}

const safeLevel = (lv: number): number =>
  Number.isFinite(lv) && lv >= 1 && Number.isInteger(lv) ? lv : 1

/** 等级够接的委托（副本） */
export function commissionsForLevel(level: number): Commission[] {
  const lv = safeLevel(level)
  return COMMISSIONS.filter((c) => c.level <= lv).map((c) => ({ ...c }))
}

/** 每个目标单位的赏钱（wuzhu / need），未知给 0 */
export function commissionYield(id: unknown): number {
  const c = find(id)
  if (!c) return 0
  const y = c.wuzhu / c.need
  return Number.isFinite(y) ? y : 0
}

/** 难度档：由委托等级现算，不另抄数值 */
export function difficultyOf(id: unknown): string {
  const c = find(id)
  if (!c) return ''
  if (c.level <= 2) return '入门'
  if (c.level <= 4) return '进阶'
  if (c.level <= 6) return '老练'
  return '艰险'
}

/** 一行可读：「标题（难度，need 个，wuzhu 五铢）」 */
export function commissionLine(id: unknown): string {
  const c = find(id)
  if (!c) return ''
  return `${c.title}（${difficultyOf(id)}，${c.need} 个，${c.wuzhu} 五铢）`
}
