/**
 * 采集产出率：一个刷新周期里平均几件 × 回收价 ÷ 周期秒数。
 * 复用 GATHER_NODES 的刷新与产量常量；⚠ 口径 demo 自创。
 */
import { BUYBACK } from '../npc'
import { GATHER_RESPAWN_S, GATHER_MIN, GATHER_MAX } from '../gather'

export function gatherYield(item: unknown): number {
  if (typeof item !== 'string' || !Object.prototype.hasOwnProperty.call(BUYBACK, item)) return 0
  const price = BUYBACK[item as keyof typeof BUYBACK]
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) return 0
  const v = ((GATHER_MIN + GATHER_MAX) / 2) * price / GATHER_RESPAWN_S
  return Number.isFinite(v) ? v : 0
}

export function gatherYieldText(item: unknown): string {
  return `每秒约 ${gatherYield(item)} 五铢`
}
