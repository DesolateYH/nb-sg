/**
 * 天赋加点路线：主属性优先，其次敏捷/体质/副属性。
 * 路线和点数均取自 talent / attrs；⚠ 优先级是 demo 自创建议。
 */
import { mainAttrOf } from '../attrs'
import { isClassId } from '../classes'
import { TALENT_ATTR_CAP, talentPointsAt, type TalentKey } from '../talent'

export function talentRoute(cls: unknown): TalentKey[] {
  if (!isClassId(cls)) return []
  const primary = mainAttrOf(cls)
  const other: TalentKey = primary === 'wuli' ? 'zhili' : 'wuli'
  return [primary, 'minjie', 'tizhi', other]
}

/** 按路线分配可用点数，单属性封顶 TALENT_ATTR_CAP */
export function talentSpendPlan(cls: unknown, level: unknown): Partial<Record<TalentKey, number>> {
  const route = talentRoute(cls)
  if (!route.length) return {}
  let left = talentPointsAt(level as number)
  const out: Partial<Record<TalentKey, number>> = {}
  for (const key of route) {
    const n = Math.min(left, TALENT_ATTR_CAP)
    if (n > 0) out[key] = n
    left -= n
    if (left <= 0) break
  }
  return out
}
