/**
 * 悬赏顾问：把木牌上那几张悬赏读成「哪张划算」。
 *
 * 纯函数，两端可共用；不进协议、不进存档。
 * ⚠ 这里的经验权重是 demo 自创（官方没有「经验折算五铢」的考据）。
 */
import { BOUNTIES, type BountyDef, type BountyId } from './bounty'
import type { ItemId } from './types'

/**
 * 1 经验折算多少五铢，仅用于把「赏钱 + 经验」压成一个可比的数。
 * ⚠ demo 自创：经验与五铢在本作里不能直接兑换，这个权重只是给玩家一个
 * 「哪张悬赏单位收益高」的读数，不参与任何真实结算。
 */
export const EXP_WEIGHT = 0.5

/**
 * 一张悬赏的「单位收益分」= (五铢 + 经验 × 权重) / 需求量。
 *
 * 用它把打怪类与采集类放到同一把尺子上：need 不同、赏钱经验都不同的两张，
 * 只比总赏钱会误导（量大的那张未必划算）。坏 def（缺字段 / 非有限 / need<=0）
 * 返回 0，不让 NaN 混进排序。
 */
export function bountyScore(def: BountyDef | null | undefined): number {
  if (!def || typeof def !== 'object') return 0
  const { wuzhu, exp, need } = def as unknown as Record<string, unknown>
  if (!Number.isFinite(wuzhu) || !Number.isFinite(exp) || !Number.isFinite(need)) return 0
  if ((need as number) <= 0) return 0
  return ((wuzhu as number) + (exp as number) * EXP_WEIGHT) / (need as number)
}

/**
 * 按玩家等级与手上材料，推荐「现在最值得跑」的一张悬赏。
 *
 * 过滤：等级不够的不算；采集类若背包里没有那样材料也算不了（打怪类无条件可接）。
 * 在剩下的里按 bountyScore 取最高。level 非法返回 null。
 * 纯函数，不进协议/存档；材料需求是本作经济自创玩法。
 */
export function bountyRecommend(
  level: number,
  inventory: readonly { itemId: ItemId; count: number }[] = [],
): BountyDef | null {
  if (!Number.isFinite(level) || level < 1) return null
  const have = new Set<ItemId>()
  if (Array.isArray(inventory)) {
    for (const s of inventory) {
      if (s && typeof s.itemId === 'string' && (s.count as number) > 0) have.add(s.itemId)
    }
  }
  let best: BountyDef | null = null
  let bestScore = -Infinity
  for (const id of Object.keys(BOUNTIES) as BountyId[]) {
    const def = BOUNTIES[id]
    if (!def || def.level > level) continue
    if (def.kind === 'item' && !have.has(def.item)) continue
    const score = bountyScore(def)
    if (score > bestScore) {
      bestScore = score
      best = def
    }
  }
  return best
}
