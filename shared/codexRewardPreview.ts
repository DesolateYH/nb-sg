/**
 * 图鉴下一档奖励预告：把「还差几条、下一档给什么」写成一行可读文案。
 * 纯派生，不进协议/存档。
 *
 * 门槛与奖励来自 codexReward 的 CODEX_REWARDS，点亮数走 nextReward 同一口径，
 * 所以这里的「还差 N 条」与 rewardSummary 的 remaining 对得上。
 *
 * ⚠ 文案措辞是 demo 自创。
 */
import { nextReward, type CodexReward } from './codexReward'
import { ITEMS } from './items'

/** 奖励的道具名。查不到就退回 id 本身 */
function itemNameOf(id: string): string {
  const table = ITEMS as Record<string, { name?: string } | undefined>
  if (!Object.prototype.hasOwnProperty.call(table, id)) return id
  const name = table[id]?.name
  return typeof name === 'string' && name.length > 0 ? name : id
}

/** 一档奖励的内容：「100 五铢」 */
export function rewardItemText(r: CodexReward): string {
  return `${r.reward.count} ${itemNameOf(r.reward.itemId)}`
}

/**
 * 下一档预告：「再点亮 N 条，可领「名字」：奖励」。
 * 全部达标或点亮数非有限时给空串，调用方据此不画这一行。
 */
export function nextRewardText(lit: number): string {
  const next = nextReward(lit)
  if (!next) return ''
  const n = Math.floor(lit)
  const remaining = Math.max(0, next.need - (n > 0 ? n : 0))
  return `再点亮 ${remaining} 条，可领「${next.name}」：${rewardItemText(next)}`
}
