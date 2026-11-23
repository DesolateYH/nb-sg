/**
 * 等级里程碑奖励（demo 自创）。
 *
 * QQ三国 官方从不公布「每 10 级送属性」这类规则（reference §4：属性由系统
 * 固定分配、玩家不能操作）。这里加一层里程碑，是为了让升级除了线性属性
 * 增长之外还有**节点感**：每跨过一个整十级，人物页能报一句并有实际收益。
 * 数值全部 demo 自创。
 *
 * 纯数据、不进协议：由 level 现算，两端必然同值。
 */

import { ZERO_ATTRS, sumAttrs, type Attrs } from './attrs'

export interface Milestone {
  level: number
  title: string
  bonus: Attrs
}

/** 每十级一档，奖励逐档提高 */
export const MILESTONES: readonly Milestone[] = [
  { level: 10, title: '10 级 · 初露锋芒', bonus: { wuli: 1, zhili: 1, tizhi: 2, minjie: 0 } },
  { level: 20, title: '20 级 · 小成', bonus: { wuli: 2, zhili: 2, tizhi: 3, minjie: 0 } },
  { level: 30, title: '30 级 · 独当一面', bonus: { wuli: 3, zhili: 3, tizhi: 4, minjie: 1 } },
  { level: 40, title: '40 级 · 一代宗师', bonus: { wuli: 4, zhili: 4, tizhi: 5, minjie: 1 } },
  { level: 50, title: '50 级 · 名动巴郡', bonus: { wuli: 5, zhili: 5, tizhi: 6, minjie: 2 } },
]

const levelOf = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v >= 1 ? Math.floor(v) : 0)

/** 恰好到达某级时触发的里程碑；非整十级或脏等级返回 null */
export function milestoneAt(level: number): Milestone | null {
  const lv = levelOf(level)
  return MILESTONES.find((m) => m.level === lv) ?? null
}

/** 已达成（等级 ≥ milestone.level）的里程碑，升序 */
export function milestonesUpTo(level: number): Milestone[] {
  const lv = levelOf(level)
  if (lv === 0) return []
  return MILESTONES.filter((m) => m.level <= lv)
}

/** 截至该级累计拿到的里程碑属性奖励 */
export function milestoneBonusAt(level: number): Attrs {
  let out: Attrs = { ...ZERO_ATTRS }
  for (const m of milestonesUpTo(level)) out = sumAttrs(out, m.bonus)
  return out
}
