/**
 * 碎裂（demo 自创）。
 *
 * 官方明文「幻梦叠 3 层眩晕 2 秒」（唤灵 140 级灵蝶翩幻梦），
 * 眩晕/昏迷在目录里已经是 actionBlock。碎裂给「攻击被控目标」一份额外
 * 伤害，奖励先控后打的配合。比例与规则都是 demo 自创。
 *
 * 纯数据、不进协议。
 */

import { type StatusId, type StatusInstance } from './status'

/** 碎裂伤害加成 30%（demo 自创） */
export const SHATTER_BONUS = 0.3
/** 触发碎裂的控制状态：眩晕与昏迷 */
const CONTROL_IDS: readonly StatusId[] = ['xuanyun', 'hunmi']

/** 目标是否处于可碎裂的控制状态（只认还活着的实例） */
function controlled(list: StatusInstance[]): boolean {
  if (!Array.isArray(list)) return false
  return list.some((s) => !!s && typeof s.id === 'string'
    && (CONTROL_IDS as readonly string[]).includes(s.id)
    && Number.isFinite(s.remain) && s.remain > 0)
}

/** 碎裂倍率：被控时 1.3，否则 1 */
export function shatterMultiplier(list: StatusInstance[]): number {
  return controlled(list) ? 1 + SHATTER_BONUS : 1
}

/** 碎裂伤害：脏输入归零，否则按倍率四舍五入 */
export function shatterDamage(damage: number, list: StatusInstance[]): number {
  if (!Number.isFinite(damage) || damage <= 0) return 0
  const out = Math.round(damage * shatterMultiplier(list))
  return Number.isFinite(out) && out > 0 ? out : 0
}

/** 某状态叠到指定层数是否触发眩晕（官方明文只有幻梦叠3层这一条） */
export function freezeAtStacks(id: StatusId, stacks: number): boolean {
  return id === 'huanmeng' && Number.isFinite(stacks) && stacks >= 3
}
