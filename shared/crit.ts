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
