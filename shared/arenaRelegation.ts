/**
 * 竞技场保级提示 —— 提醒玩家离本段下限（掉段线）还有多远。
 *
 * 纯数据派生，不进协议/存档。注意：现有 arena 代码没有真正的掉段结算，
 * 这里只是「若按段位下限掉段」的提示文案；真正掉段要服务端结算，见 DEFERRED.md。
 * ⚠ 保级缓冲宽度与「跌回上一段」的规则全部 **demo 自创**。
 */
import { ARENA_TIERS, tierIndex } from './arenaRank'

/** 距本段下限小于该分数即视为贴近掉段线。demo 自创 */
export const DEMOTE_MARGIN = 30

/** 是否贴近掉段线：最低段永不掉段；非有限返回 false */
export function isNearDemotion(rating: number): boolean {
  const idx = tierIndex(rating)
  if (idx <= 0) return false
  return rating - ARENA_TIERS[idx].min < DEMOTE_MARGIN
}

/**
 * 保级提示文案：
 * - 最低段：「青铜是最低段，不会掉段」
 * - 贴近掉段线：「已贴近掉段线：再掉 21 分即跌回青铜」
 * - 其余：「暂不掉段：距白银下限 50 分」
 * 非有限积分返回空串。
 */
export function relegationHint(rating: number): string {
  const idx = tierIndex(rating)
  if (idx < 0) return ''
  const tier = ARENA_TIERS[idx]
  if (idx === 0) return `${tier.name}是最低段，不会掉段`
  const distance = rating - tier.min
  const prev = ARENA_TIERS[idx - 1]
  if (distance < DEMOTE_MARGIN) {
    return `已贴近掉段线：再掉 ${Math.floor(distance) + 1} 分即跌回${prev.name}`
  }
  return `暂不掉段：距${tier.name}下限 ${Math.floor(distance)} 分`
}
