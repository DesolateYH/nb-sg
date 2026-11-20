/**
 * 竞技场总览 —— 把前面各纯函数拼成一份档案与一句战报。
 *
 * 纯数据聚合，不进协议/存档；复用已有的 rankBadge 排行榜徽标通道。
 * 数值没有新设定，全部来自 rating/rank/reward/season 模块。
 */
import { rankBadge } from './rankGuide'
import { rankLabel, rankOf } from './arenaRank'
import { rewardForRating } from './arenaReward'
import { seasonIndexOf, seasonRemainingMs } from './arenaSeason'
import type { SettlementResult } from './arenaSettlement'

export interface ArenaProfile {
  rating: number
  wins: number
  tierId: string
  tierName: string
  division: number
  label: string
  title: string
  coins: number
  lbBadge: string
  seasonIndex: number
  seasonRemainingMs: number
}

/** 积分坏掉时没有段位可言：段位/称号/金币留空，其余如常派生 */
function emptyProfile(
  wins: number,
  leaderboardRank: number,
  nowMs: number,
): ArenaProfile {
  return {
    rating: 0,
    wins: Number.isFinite(wins) && wins > 0 ? Math.floor(wins) : 0,
    tierId: '',
    tierName: '',
    division: 0,
    label: '',
    title: '',
    coins: 0,
    lbBadge: rankBadge(leaderboardRank),
    seasonIndex: seasonIndexOf(nowMs),
    seasonRemainingMs: seasonRemainingMs(nowMs),
  }
}

/** 聚合一份竞技场档案。所有字段对坏输入都保持有限/非空串合法值 */
export function arenaProfile(
  rating: number,
  wins: number,
  leaderboardRank: number,
  nowMs: number,
): ArenaProfile {
  if (!Number.isFinite(rating)) return emptyProfile(wins, leaderboardRank, nowMs)
  const r = rankOf(rating)
  const reward = rewardForRating(rating)
  return {
    rating: Math.round(rating),
    wins: Number.isFinite(wins) && wins > 0 ? Math.floor(wins) : 0,
    tierId: r?.tierId ?? '',
    tierName: r?.tierName ?? '',
    division: r?.division ?? 0,
    label: rankLabel(rating),
    title: reward?.title ?? '',
    coins: reward?.coins ?? 0,
    lbBadge: rankBadge(leaderboardRank),
    seasonIndex: seasonIndexOf(nowMs),
    seasonRemainingMs: seasonRemainingMs(nowMs),
  }
}

/** 一句话战报：胜负、积分变化（带连胜奖励）、结算后积分 */
export function arenaResultLine(result: SettlementResult, won: boolean): string {
  const sign = result.delta >= 0 ? '+' : ''
  const bonus = result.bonus > 0 ? `（含连胜 +${result.bonus}）` : ''
  return `${won ? '胜' : '负'} ${sign}${result.delta} 分${bonus} → ${result.ratingAfter}`
}
