/**
 * 当前等级可接的悬赏列表。复用 BOUNTIES 的等级门槛。
 */
import { BOUNTIES } from '../bounty'

export interface BountyAdviceRow { id: string; title: string; eligible: boolean }

export function bountyAdvice(level: unknown): BountyAdviceRow[] {
  if (typeof level !== 'number' || !Number.isFinite(level)) return []
  const lv = Math.floor(level)
  return Object.values(BOUNTIES)
    .filter((d) => d.level <= lv)
    .map((d) => ({ id: d.id, title: d.title, eligible: true }))
}
