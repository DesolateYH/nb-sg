/**
 * 装备强化 +N（demo 自创）。
 *
 * 官方有装备打造与品质体系（reference §4.5），但没有「+N 强化」的公开规则。
 * 这里给装备加成按强化等级线性放大，每级 +10%，上限 +10；费用随级递增。
 * 全部数值 demo 自创，纯数据、不进协议。
 */

import { type Attrs } from './attrs'

/** 强化上限 +10（demo 自创） */
export const ENHANCE_MAX = 10
/** 每级加成 10%（demo 自创） */
export const ENHANCE_PER_LEVEL = 0.1

const levelOf = (v: unknown): number => {
  if (!Number.isFinite(v)) return 0
  return Math.min(ENHANCE_MAX, Math.max(0, Math.floor(v as number)))
}

/** 强化后的属性加成：每级 +10%，逐条向下取整。等级夹在 0~10 */
export function enhanceBonus(base: Attrs, level: number): Attrs {
  const o = base && typeof base === 'object'
    ? (base as unknown as Record<string, unknown>) : {}
  const levelPct = levelOf(level) * ENHANCE_PER_LEVEL * 100
  const scale = (v: unknown): number => {
    const n = typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0
    // 先按整数百分率相乘再除 100：45×1.4 用 double 会算成 62.999… 被 floor 成 62，
    // 而 (45×140)/100 = 63 精确。与 shared/attrs.ts 的「先整数后除」同一条规矩。
    const out = Math.floor((n * (100 + levelPct)) / 100)
    return Number.isFinite(out) && out > 0 ? out : 0
  }
  return {
    wuli: scale(o.wuli),
    zhili: scale(o.zhili),
    tizhi: scale(o.tizhi),
    minjie: scale(o.minjie),
  }
}

/** 强化到下一级需要的五铢，随等级线性增长，封顶在 +10 档 */
export function enhanceCost(level: number): number {
  return 10 + levelOf(level) * 10
}
