/**
 * 竞技场晋升提示 —— 告诉玩家离下一段还差多少分。
 *
 * 纯数据派生，不进协议/存档：积分是唯一输入，段位门槛来自 arenaRank。
 * ⚠ 提示文案为 **demo 自创**；段位门槛本身也是 demo 自创（见 arenaRank）。
 */
import { ARENA_TIERS, rankLabel, tierIndex, type ArenaTier } from './arenaRank'

/** 积分所在段位的下一段；已是王者或非有限积分返回 null */
export function nextTierOf(rating: number): ArenaTier | null {
  const idx = tierIndex(rating)
  if (idx < 0 || idx + 1 >= ARENA_TIERS.length) return null
  return ARENA_TIERS[idx + 1]
}

/** 距下一段还差多少分（向上取整，至少 1）；无下一段或非有限返回 null */
export function gapToNextTier(rating: number): number | null {
  const next = nextTierOf(rating)
  if (!next) return null
  return Math.ceil(next.min - rating)
}

/**
 * 晋升提示文案：「距黄金 I 还差 50 分」。
 * 王者返回「已是王者段位」；非有限积分返回空串。
 */
export function promotionHint(rating: number): string {
  const next = nextTierOf(rating)
  if (next) return `距${rankLabel(next.min)} 还差 ${gapToNextTier(rating)} 分`
  if (tierIndex(rating) >= 0) return '已是王者段位'
  return ''
}
