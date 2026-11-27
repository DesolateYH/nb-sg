/**
 * 领赏凭证 —— 交差所需进度与赏钱，从悬赏委托现算，纯数据。
 *
 * 不进协议存档，两端现算同值。
 */
import { COMMISSIONS, commissionOf } from './bountyCommission'

export interface Claim {
  id: string
  need: number
}

export const CLAIMS: readonly Claim[] = COMMISSIONS.map((c) => ({ id: c.id, need: c.need }))

const BY_ID = new Map<string, Claim>(CLAIMS.map((c) => [c.id, c]))

const find = (id: unknown): Claim | null => {
  if (typeof id !== 'string') return null
  const c = BY_ID.get(id)
  return c ? { ...c } : null
}

/** 凭证（副本），未知给 null */
export function claimOf(id: unknown): Claim | null {
  return find(id)
}

/** 进度是否够交差 */
export function canClaim(id: unknown, progress: number): boolean {
  const c = find(id)
  if (!c) return false
  return Number.isFinite(progress) && progress >= c.need && Number.isInteger(progress)
}

/** 交差实得赏钱，未达标给 0 */
export function claimReward(id: unknown, progress: number): number {
  if (!canClaim(id, progress)) return 0
  const commission = commissionOf(id)
  return commission ? commission.wuzhu : 0
}

/** 全部凭证 id */
export function claimTargets(): string[] {
  return CLAIMS.map((c) => c.id)
}

/** 一行可读，未知给空串 */
export function claimLine(id: unknown): string {
  const c = find(id)
  return c ? `交 ${c.id}：需 ${c.need} 份` : ''
}
