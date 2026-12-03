/**
 * 消耗层数的追加伤害（纯派生）。
 *
 * 追风逐电这类招式会吃掉目标身上的追魂风箭层数，每层追加一份伤害。
 * 结算时层数会被目标状态的 maxStacks 封顶（shared/status.ts 的 tickStatuses
 * 也用同一上限），这里按同一规则算出「吃这么多层能多打多少」，供技能页说明。
 */
import type { MoveDef } from './classes'
import { STATUSES } from './status'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 招式吃 stacks 层时的追加伤害。层数先夹到 [0, 该状态上限]；非消耗招式返回 0 */
export function consumeBonusOf(m: MoveDef, stacks: number): number {
  const c = (m.spec as { consumeStacks?: { id: string; dmgPerStack: number } }).consumeStacks
  if (!c || !hasOwn(STATUSES, c.id)) return 0
  if (!Number.isFinite(stacks) || stacks <= 0) return 0
  const cap = STATUSES[c.id as keyof typeof STATUSES].maxStacks ?? 1
  const n = Math.min(Math.floor(stacks), cap)
  return n * c.dmgPerStack
}
