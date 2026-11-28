/**
 * 护送委托 —— 从悬赏委托现算护送版本，风险按等级、报酬按赏钱折半。
 *
 * ⚠ 折半比例 demo 自创。纯数据、不进协议存档，两端现算同值。
 */
import { COMMISSIONS } from './bountyCommission'

export interface Escort {
  id: string
  risk: number
  pay: number
}

export const ESCORTS: readonly Escort[] = COMMISSIONS.map((c) => ({
  id: c.id,
  risk: c.level,
  pay: Math.max(1, Math.floor(c.wuzhu / 2)),
}))

const BY_ID = new Map<string, Escort>(ESCORTS.map((e) => [e.id, e]))

const find = (id: unknown): Escort | null => {
  if (typeof id !== 'string') return null
  const e = BY_ID.get(id)
  return e ? { ...e } : null
}

/** 护送条目（副本），未知给 null */
export function escortOf(id: unknown): Escort | null {
  return find(id)
}

/** 风险等级 */
export function escortRisk(id: unknown): number {
  const e = find(id)
  return e ? e.risk : 0
}

/** 护送 n 次的报酬，坏次数给 0 */
export function escortedReward(id: unknown, times: number): number {
  const e = find(id)
  if (!e || !Number.isFinite(times) || times < 0 || !Number.isInteger(times)) return 0
  return e.pay * times
}

/** 全部护送目标 id */
export function escortTargets(): string[] {
  return ESCORTS.map((e) => e.id)
}

/** 一行可读，未知给空串 */
export function escortLine(id: unknown): string {
  const e = find(id)
  return e ? `护送 ${e.id}（风险 ${e.risk}，报酬 ${e.pay} 五铢）` : ''
}
