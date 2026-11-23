/**
 * 灵魂链接（demo 自创）。
 *
 * 被链接的多个目标分摊同一份伤害，是团队减伤/副本机制的常见一环。
 * 官方没有这个状态名，本文件只提供纯数据的伤害拆分层，
 * 链接关系由调用方（状态/阵法）维护。
 */

/** 最多链接 4 个额外目标（demo 自创） */
export const SOUL_LINK_MAX = 4

export interface SoulSplit {
  /** 主目标承担的伤害 */
  primary: number
  /** 每个链接目标承担的伤害 */
  others: number[]
}

/**
 * 把一次伤害在 1+N 个目标间均分。余数留给主目标，保证总和恒等于原伤害。
 * 脏伤害归零，脏链接数按 0 处理（不拆分）。
 */
export function splitSoulDamage(damage: number, links: number): SoulSplit {
  if (!Number.isFinite(damage) || damage <= 0) return { primary: 0, others: [] }
  const total = Math.floor(damage)
  const n = Number.isFinite(links) && links > 0
    ? Math.min(SOUL_LINK_MAX, Math.floor(links)) : 0
  if (n === 0) return { primary: total, others: [] }
  const share = Math.floor(total / (n + 1))
  return { primary: total - share * n, others: Array(n).fill(share) }
}
