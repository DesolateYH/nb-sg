/**
 * 竞技场赛季奖励预告 —— 让玩家在赛季中途就看到「这季大概能拿多少」。
 *
 * 纯数据派生，不进协议/存档：金币与称号复用 arenaReward 的 seasonGrant，
 * 分档表按 arenaRank 的段位顺序现算。⚠ 所有金额与称号均为 **demo 自创**。
 */
import { ARENA_TIERS } from './arenaRank'
import { ARENA_REWARDS, rankRewardCoins, rewardForRating, seasonGrant } from './arenaReward'

/**
 * 赛季预告一行：「本季预计 700 金币（段位 200 + 名次 500）· 黄金骑士」。
 * 积分非有限返回空串（没有段位就没有可预告的奖励）。
 */
export function seasonPreviewLine(rating: number, rank: number): string {
  const reward = rewardForRating(rating)
  if (!reward) return ''
  const grant = seasonGrant(rank, rating)
  const rankCoins = rankRewardCoins(rank)
  return `本季预计 ${grant.coins} 金币（段位 ${reward.coins} + 名次 ${rankCoins}）· ${grant.title}`
}

export interface SeasonRewardRow {
  tierId: string
  tierName: string
  /** 进入该段位的最低积分 */
  minRating: number
  coins: number
  title: string
}

/** 赛季奖励分档表：由低到高，每段一行，供面板做表格 */
export function seasonRewardRows(): SeasonRewardRow[] {
  return ARENA_TIERS.map((tier) => {
    const reward = ARENA_REWARDS[tier.id]
    return {
      tierId: tier.id,
      tierName: tier.name,
      minRating: tier.min,
      coins: reward.coins,
      title: reward.title,
    }
  })
}
