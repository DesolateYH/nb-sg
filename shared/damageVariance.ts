/**
 * 伤害浮动（demo 自创）。
 *
 * 固定伤害每次都一模一样，打怪缺乏手感；给一招的基准伤害一个 ±10% 的
 * 波动区间，让每次命中有细微差别。roll 由调用方注入，纯函数可重放。
 * 官方从不公布伤害浮动规则，数值全部 demo 自创。
 */

/** 默认浮动幅度 ±10%（demo 自创） */
export const DEFAULT_SPREAD = 0.1
/** 浮动幅度上限 ±50%（demo 自创） */
export const MAX_SPREAD = 0.5

const spreadOf = (v: number): number =>
  (Number.isFinite(v) ? Math.min(MAX_SPREAD, Math.max(0, v)) : DEFAULT_SPREAD)

/** 基准伤害的浮动上下界，四舍五入 */
export function damageRange(base: number, spread = DEFAULT_SPREAD): { min: number; max: number } {
  if (!Number.isFinite(base) || base <= 0) return { min: 0, max: 0 }
  const s = spreadOf(spread)
  return {
    min: Math.round(base * (1 - s)),
    max: Math.round(base * (1 + s)),
  }
}

/**
 * 用注入的 roll（合法区间 [0,1)）在浮动区间内取一次伤害。
 * roll=0 取下界、1 取上界、0.5 取基准；非法 roll 或脏伤害返回 0。
 */
export function rollDamage(base: number, roll: number, spread = DEFAULT_SPREAD): number {
  if (!Number.isFinite(base) || base <= 0) return 0
  if (!Number.isFinite(roll) || roll < 0 || roll > 1) return 0
  const s = spreadOf(spread)
  const out = Math.round(base * (1 - s + roll * 2 * s))
  return Number.isFinite(out) && out > 0 ? out : 0
}
