/**
 * 职业被动（demo 自创）。
 *
 * QQ三国 官方有 12 个转职职业与各自特色，但没有「每职业到等级自动获得
 * 被动属性」的规则（属性由系统固定分配，见 reference §4）。本层是 demo 自创，
 * 用来强化六职业的特色：到 10/20/30 级各解锁一条被动。
 *
 * 纯数据、不进协议：由 (职业, 等级) 现算。
 */

import { ZERO_ATTRS, sumAttrs, type Attrs } from './attrs'
import type { ClassId } from './types'

export interface ClassPassive {
  level: number
  name: string
  bonus: Attrs
}

const p = (level: number, name: string, bonus: Partial<Attrs>): ClassPassive => ({
  level, name, bonus: { ...ZERO_ATTRS, ...bonus },
})

/** 六职业各三条被动（demo 自创），按等级升序 */
export const CLASS_PASSIVES: Record<ClassId, readonly ClassPassive[]> = {
  jianshi: [p(10, '剑心', { wuli: 2 }), p(20, '剑意', { wuli: 3 }), p(30, '剑道', { wuli: 4 })],
  haojie: [p(10, '蛮力', { wuli: 2 }), p(20, '铁骨', { tizhi: 3 }), p(30, '霸气', { wuli: 4 })],
  yinyangshi: [p(10, '火种', { zhili: 2 }), p(20, '炎心', { zhili: 3 }), p(30, '离火', { zhili: 4 })],
  xianshushi: [p(10, '水润', { zhili: 2 }), p(20, '清心', { tizhi: 3 }), p(30, '甘露', { zhili: 4 })],
  huanling: [p(10, '灵韵', { zhili: 2 }), p(20, '铃心', { minjie: 3 }), p(30, '金铃', { zhili: 4 })],
  youxia: [p(10, '鹰眼', { wuli: 2 }), p(20, '疾风', { minjie: 3 }), p(30, '穿云', { wuli: 4 })],
}

const valid = (v: unknown): v is ClassId =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(CLASS_PASSIVES, v)

const levelOf = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : 0)

/** 恰好到达某级时解锁的被动；其他等级或脏职业返回 null */
export function passiveOf(cls: ClassId, level: number): ClassPassive | null {
  if (!valid(cls)) return null
  return CLASS_PASSIVES[cls].find((x) => x.level === levelOf(level)) ?? null
}

/** 截至该级累计已解锁的被动属性加成 */
export function passiveBonusAt(cls: ClassId, level: number): Attrs {
  if (!valid(cls)) return { ...ZERO_ATTRS }
  const lv = levelOf(level)
  let out: Attrs = { ...ZERO_ATTRS }
  for (const x of CLASS_PASSIVES[cls]) {
    if (x.level <= lv) out = sumAttrs(out, x.bonus)
  }
  return out
}
