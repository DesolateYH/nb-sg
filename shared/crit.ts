/**
 * 暴击。
 *
 * QQ三国 官方确实有暴击：游侠 110 级「矢灵镇雷霆」原文写「目标带追魂/缚足时
 * 必定暴击」（见 docs/superpowers/reference/qq-sanguo-official-data.md §3.5）。
 * 但官方**从不公布暴击率公式、基础倍率或各类加成数值**，所以本文件的常量
 * 全部是 **demo 自创**，不假称换算自官方。
 *
 * 这里只放纯数据函数：两端各自从属性现算，不进协议。判定与伤害缩放由
 * server/combatResolve.ts 调用（见 resolveCrit）。
 */

import { type Attrs } from './attrs'
import { type StatusId, type StatusInstance } from './status'

/** 基础暴击率 5%（demo 自创） */
export const CRIT_BASE_RATE = 0.05
/** 每点敏捷 +0.5% 暴击率（demo 自创） */
export const CRIT_PER_MINJIE = 0.005
/** 暴击率上限 50%（demo 自创，避免堆敏捷后刀刀暴击） */
export const CRIT_RATE_CAP = 0.5
/** 基础暴击倍率 1.5 倍（demo 自创） */
export const CRIT_BASE_MULT = 1.5
/** 每点主属性 +0.2% 暴击伤害（demo 自创） */
export const CRIT_PER_MAIN_ATTR = 0.002
/** 暴击倍率上限 2.5 倍（demo 自创） */
export const CRIT_MULT_CAP = 2.5

const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

/**
 * 当前暴击率，0~CRIT_RATE_CAP。敏感受脏数据污染时按 0 处理。
 */
export function critRateOf(attrs: Attrs): number {
  const minjie = num(attrs && (attrs as unknown as Record<string, unknown>).minjie)
  const rate = CRIT_BASE_RATE + minjie * CRIT_PER_MINJIE
  return Number.isFinite(rate) ? Math.min(CRIT_RATE_CAP, Math.max(0, rate)) : CRIT_BASE_RATE
}

/**
 * 当前暴击倍率。吃角色较高的那条主属性（物理吃武力、法术吃智力，
 * 用较高者表达「专精一系」），从 CRIT_BASE_MULT 起、封顶 CRIT_MULT_CAP。
 * 缺字段 / 脏数据一律按 0 加成处理。
 */
export function critMultiplierOf(attrs: Attrs): number {
  const o = attrs && typeof attrs === 'object'
    ? (attrs as unknown as Record<string, unknown>) : {}
  const main = Math.max(num(o.wuli), num(o.zhili))
  const mult = CRIT_BASE_MULT + main * CRIT_PER_MAIN_ATTR
  return Number.isFinite(mult) ? Math.min(CRIT_MULT_CAP, Math.max(CRIT_BASE_MULT, mult)) : CRIT_BASE_MULT
}

/** 一次暴击判定的结果 */
export interface CritResult {
  /** 结算后的整数伤害 */
  damage: number
  /** 是否暴击，供客户端决定飘字样式 */
  crit: boolean
}

/**
 * 一次伤害的暴击结算。roll 由调用方注入（服务端用 Math.random、测试用固定值），
 * 本函数保持纯函数，两端都能重放。
 *
 * 判定用 `roll < rate`：标准 random 落在 [0,1)，于是 rate 就是暴击概率本身，
 * rate=0 恒不暴击、rate=1 恒暴击，边界无需特判。
 * forced 是「必定暴击」类招式的入口（官方游侠 110 矢灵镇雷霆），
 * 它越过概率判定但**仍吃倍率**。
 *
 * 脏输入一律退化成「不暴击且伤害不变」而不是把 NaN 写进血量：
 * 负伤害归零、非法倍率按 1、非法概率按 0、非法 roll 按 1（即不暴击）。
 */
export function resolveCrit(
  damage: number, rate: number, multiplier: number, roll: number, forced = false,
): CritResult {
  const base = Number.isFinite(damage) && damage > 0 ? Math.floor(damage) : 0
  const r = Number.isFinite(rate) ? Math.min(1, Math.max(0, rate)) : 0
  const multOk = Number.isFinite(multiplier) && multiplier >= 1
  const mult = multOk ? multiplier : 1
  const p = Number.isFinite(roll) ? roll : 1
  // 0 伤害或无效倍率不产生暴击：飘字不该出现「暴击 0」或「暴击但没有加成」，
  // 脏输入也不该被判成一次有效命中
  const crit = base > 0 && multOk && (forced || p < r)
  if (!crit) return { damage: base, crit: false }
  const boosted = base * mult
  if (!Number.isFinite(boosted)) return { damage: base, crit: false }
  return { damage: Math.round(boosted), crit: true }
}

/**
 * 触发「必定暴击」的目标状态。官方游侠 110 级矢灵镇雷霆原文：
 * 「目标带追魂/缚足时必定暴击」（reference §3.5）。
 * 追魂风箭是官方追魂在游侠一脉的叠层版本，demo 把它一并算进来，
 * 否则游侠自己叠满 10 层的招牌 DoT 反而不触发自己的必暴机制。
 * 这是 **demo 扩展**，不是官方明文。
 */
export const FORCED_CRIT_STATUS_IDS: readonly StatusId[] = ['zhuihun', 'zhuihunfengjian', 'fuzu']

/**
 * 目标身上有没有「必定暴击」状态。只认还活着的实例（remain > 0 且有限），
 * 已到期的图标残留与脏快照都不能白送一次暴击。
 * 传入 ids 可换判定集合，便于不同招式复用（例如只认缚足）。
 */
export function forcedCritFromStatuses(
  statuses: StatusInstance[], ids: readonly StatusId[] = FORCED_CRIT_STATUS_IDS,
): boolean {
  if (!Array.isArray(statuses) || !Array.isArray(ids) || ids.length === 0) return false
  for (const s of statuses) {
    if (!s || typeof s !== 'object' || typeof s.id !== 'string') continue
    if (!Number.isFinite(s.remain) || s.remain <= 0) continue
    if ((ids as readonly string[]).includes(s.id)) return true
  }
  return false
}
