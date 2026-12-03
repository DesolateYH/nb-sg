/**
 * 升级后的伤害提升说明（纯派生）。
 *
 * 用 shared/burstEstimate.ts 的 10 秒伤害估算，比较升级前后两个等级的差值，
 * 写成一行「升到 N 级，10 秒伤害 +X」。差值不为正时说明暂无提升。
 * 口径与估算一致（demo 自创，不含暴击与减伤）。
 */
import { burstDamageOver } from './burstEstimate'
import type { ClassId } from './types'

const SECONDS = 10

/** 从 fromLevel 升到 toLevel 后，10 秒伤害估算的提升量说明 */
export function burstGainLine(cls: ClassId, fromLevel: number, toLevel: number, power: number): string {
  const before = burstDamageOver(cls, fromLevel, power, SECONDS)
  const after = burstDamageOver(cls, toLevel, power, SECONDS)
  const gain = after - before
  if (!(gain > 0)) return '暂无伤害提升'
  return `升到 ${toLevel} 级，${SECONDS} 秒伤害 +${gain}`
}
