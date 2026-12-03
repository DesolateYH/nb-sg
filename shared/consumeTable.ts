/**
 * 消耗层数的对照表（纯派生）。
 *
 * 与 shared/lifestealTable.ts 同一写法：取 0 层、半满、满层三档，列出每档
 * 能追加的伤害。追加值来自 shared/consumeBonus.ts，层数上限取自该状态的
 * maxStacks，不在这里另算。
 */
import type { MoveDef } from './classes'
import { consumeBonusOf } from './consumeBonus'
import { STATUSES } from './status'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 消耗层数的招式在 0、半满、满层三档的追加伤害。没有消耗效果返回空数组 */
export function consumeTableLines(m: MoveDef): string[] {
  const c = (m.spec as { consumeStacks?: { id: string } }).consumeStacks
  if (!c || !hasOwn(STATUSES, c.id)) return []
  const cap = STATUSES[c.id as keyof typeof STATUSES].maxStacks ?? 1
  return [0, Math.floor(cap / 2), cap].map(
    (n) => `${n} 层 追加 ${consumeBonusOf(m, n)} 点`,
  )
}
