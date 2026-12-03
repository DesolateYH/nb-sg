/**
 * 持续伤害每秒速率（纯派生）。
 *
 * 一招挂的每个持续伤害状态按「每跳伤害 ÷ 跳间隔」折成每秒伤害，相加得到
 * 这一招的持续伤害速率，保留两位小数。它只描述「挂上之后每秒掉多少血」，
 * 与 shared/dotTotal.ts 的打满总量、shared/moveCompare.ts 的直接伤害速率
 * 不相加，三者分开展示。
 */
import type { MoveDef } from './classes'
import { STATUSES, type StatusApply } from './status'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 招式挂上的持续伤害每秒总量，两位小数。没有持续伤害返回 0 */
export function dotRatePerSecOf(m: MoveDef): number {
  const applies = (m.spec as { applies?: StatusApply[] }).applies ?? []
  let rate = 0
  for (const a of applies) {
    if (!a || !hasOwn(STATUSES, a.id)) continue
    const def = STATUSES[a.id]
    if (def.effect !== 'dot' || def.interval === undefined || def.interval <= 0) continue
    const mag = typeof a.mag === 'number' && Number.isFinite(a.mag) ? a.mag : 0
    rate += mag / def.interval
  }
  return Math.round(rate * 100) / 100
}
