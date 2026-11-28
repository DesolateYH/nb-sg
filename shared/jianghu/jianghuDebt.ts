/**
 * 江湖债 —— 欠 NPC 的钱与到期时刻，从档案派生债主，纯数据。
 *
 * ⚠ 金额与期限 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Debt {
  id: string
  creditor: string
  amount: number
  dueTick: number
}

const IDS = new Set<string>(NPC_PROFILES.map((p) => p.id))

export const DEBTS: readonly Debt[] = [
  { id: 'debt-huo', creditor: 'huolang', amount: 30, dueTick: 5000 },
  { id: 'debt-tie', creditor: 'tiejiang', amount: 80, dueTick: 9000 },
].filter((d) => IDS.has(d.creditor))

const BY_ID = new Map<string, Debt>(DEBTS.map((d) => [d.id, d]))

const find = (id: unknown): Debt | null => {
  if (typeof id !== 'string') return null
  const d = BY_ID.get(id)
  return d ? { ...d } : null
}

const safeTick = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : -1

/** 债务（副本），未知给 null */
export function debtOf(id: unknown): Debt | null {
  return find(id)
}

/** 距离到期的 tick，已过期为 0；坏 tick 当作 0 时刻 */
export function debtDue(id: unknown, tick: number): number {
  const d = find(id)
  if (!d) return 0
  const t = safeTick(tick)
  return Math.max(0, d.dueTick - (t < 0 ? 0 : t))
}

/** 债务状态：未到期 / 到期 / 逾期 */
export function debtStatus(id: unknown, tick: number): string {
  const d = find(id)
  if (!d) return ''
  const t = safeTick(tick)
  if (t < 0 || t < d.dueTick) return 'unpaid'
  if (t === d.dueTick) return 'due'
  return 'overdue'
}

/** 债主 id 列表 */
export function debtCreditors(): string[] {
  return DEBTS.map((d) => d.creditor)
}

/** 一行可读，未知给空串 */
export function debtLine(id: unknown): string {
  const d = find(id)
  return d ? `欠 ${d.creditor} ${d.amount} 五铢，第 ${d.dueTick} tick 到期` : ''
}
