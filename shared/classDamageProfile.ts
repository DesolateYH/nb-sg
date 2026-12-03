/**
 * 职业伤害速览（纯派生）。
 *
 * 技能页顶部的两行摘要：已学伤害招式里每秒伤害最高的一招，以及按冷却打满
 * 10 秒的伤害估算。两者分别来自 shared/moveRank.ts 与 shared/burstEstimate.ts，
 * 口径都是 demo 自创（不含暴击与减伤），这里只拼接文字。
 */
import { burstDamageOver } from './burstEstimate'
import { rankByDps } from './moveRank'
import type { ClassId } from './types'

export const PROFILE_EMPTY_LINE = '暂无伤害招式'
const PROFILE_SECONDS = 10

/**
 * 某职业某等级下的伤害速览两行。没有已学伤害招式、基础伤害非法或职业未知时，
 * 只给一句「暂无伤害招式」。
 */
export function classDamageProfileLines(cls: ClassId, level: number, power: number): string[] {
  const ranked = rankByDps(cls).filter((r) => r.level <= level)
  if (ranked.length === 0 || !Number.isFinite(power) || power <= 0) return [PROFILE_EMPTY_LINE]
  const top = ranked[0]
  const total = burstDamageOver(cls, level, power, PROFILE_SECONDS)
  return [
    `每秒伤害最高：${top.name}（${top.perSec}）`,
    `${PROFILE_SECONDS} 秒伤害估算：${total}（基础 ${power}）`,
  ]
}
