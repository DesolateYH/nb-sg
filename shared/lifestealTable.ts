/**
 * 吸血随层数的对照表（纯派生）。
 *
 * 风驰箭走的吸血比例 = 基础 + 目标身上的追魂风箭层数 × 每层加成，
 * 比例计算复用 shared/lifesteal.ts 的 lifestealRatio，这里只取三个典型层数
 * （0 层、半满、满层）列出来，方便玩家一眼看到层数的价值。
 * 层数上限取自该状态的 maxStacks。
 */
import type { MoveDef } from './classes'
import { lifestealRatio } from './lifesteal'
import { STATUSES } from './status'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)
const pct = (r: number): string => `${Math.round(r * 100)}%`

/** 吸血招式在 0、半满、满层三档的吸血比例文字。没有吸血效果返回空数组 */
export function lifestealTableOf(m: MoveDef): string[] {
  const l = (m.spec as { lifesteal?: { id: string; base: number; perStack: number } }).lifesteal
  if (!l || !hasOwn(STATUSES, l.id)) return []
  const cap = STATUSES[l.id as keyof typeof STATUSES].maxStacks ?? 1
  return [0, Math.floor(cap / 2), cap].map(
    (n) => `${n} 层 吸血 ${pct(lifestealRatio(l.base, n, l.perStack))}`,
  )
}
