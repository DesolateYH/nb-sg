/**
 * 多段打击（demo 自创）。
 *
 * 官方招式表里大量「多目标」描述，但没有公布「一次出招拆成几段、每段多少」。
 * 本文件提供把一份基础伤害拆成 N 段的纯数据层，段数与每段比例由招式传入。
 * 数值与规则都是 demo 自创。
 */

/** 段数上限 10（demo 自创，防止一次出招刷出几十条飘字） */
export const MULTIHIT_MAX = 10

/** 段数夹到 1~10；非有限按 1 */
export function clampHits(hits: number): number {
  if (!Number.isFinite(hits)) return 1
  return Math.min(MULTIHIT_MAX, Math.max(1, Math.floor(hits)))
}

/**
 * 每段伤害数组。每段 = 基础伤害 × 每段比例，向下取整；
 * 脏基础伤害返回空数组（这次出招不该存在），脏比例按 0 处理。
 */
export function multiHitDamages(base: number, hits: number, perHitRatio: number): number[] {
  if (!Number.isFinite(base) || base <= 0) return []
  const n = clampHits(hits)
  const r = Number.isFinite(perHitRatio) ? Math.max(0, perHitRatio) : 0
  const out: number[] = []
  for (let i = 0; i < n; i++) {
    const v = Math.floor(base * r)
    out.push(Number.isFinite(v) && v > 0 ? v : 0)
  }
  return out
}
