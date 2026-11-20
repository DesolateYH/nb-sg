/**
 * 竞技场奖励 —— 段位/名次对应的称号、金币与徽标。
 *
 * 纯数据查表与派生，不进协议/存档（发奖要服务端写战绩，见 DEFERRED.md）。
 * ⚠ 所有称号与金币数都是 **demo 自创**：《QQ三国》官方没有竞技场奖励。
 */
import { tierOf } from './arenaRank'

export interface ArenaReward {
  tierId: string
  title: string
  coins: number
  badge: string
}

/** 段位 → 赛季奖励。demo 自创数值 */
export const ARENA_REWARDS: Record<string, ArenaReward> = {
  bronze: { tierId: 'bronze', title: '青铜斗士', coins: 50, badge: '铜' },
  silver: { tierId: 'silver', title: '白银勇士', coins: 100, badge: '银' },
  gold: { tierId: 'gold', title: '黄金骑士', coins: 200, badge: '金' },
  platinum: { tierId: 'platinum', title: '铂金统帅', coins: 350, badge: '铂' },
  diamond: { tierId: 'diamond', title: '钻石王者', coins: 600, badge: '钻' },
  king: { tierId: 'king', title: '竞技之王', coins: 1000, badge: '王' },
}

/** 按段位 id 查奖励；未知/非字符串返回 null */
export function rewardForTier(tierId: unknown): ArenaReward | null {
  if (typeof tierId !== 'string') return null
  // 只认自有键：'constructor'/'__proto__' 这类原型链键不能冒充奖励
  if (!Object.prototype.hasOwnProperty.call(ARENA_REWARDS, tierId)) return null
  return ARENA_REWARDS[tierId] ?? null
}

/** 按积分查奖励（借段位映射）；非有限积分返回 null */
export function rewardForRating(rating: number): ArenaReward | null {
  const tier = tierOf(rating)
  return tier ? rewardForTier(tier.id) : null
}

/**
 * 名次额外金币：1 名 1000 / 2~3 名 500 / 4~10 名 200，其余 0。
 * 名次必须是 >=1 的整数。demo 自创
 */
export function rankRewardCoins(rank: number): number {
  if (!Number.isInteger(rank) || rank < 1) return 0
  if (rank === 1) return 1000
  if (rank <= 3) return 500
  if (rank <= 10) return 200
  return 0
}

/** 赛季结算：段位金币 + 名次奖励，称号取段位称号（无段位则空） */
export function seasonGrant(
  rank: number,
  rating: number,
): { coins: number; title: string } {
  const tierReward = rewardForRating(rating)
  return {
    coins: (tierReward?.coins ?? 0) + rankRewardCoins(rank),
    title: tierReward?.title ?? '',
  }
}
