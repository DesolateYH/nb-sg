/**
 * 装备耐久（demo 自创）。
 *
 * 官方有装备打造与品质（reference §4.5），但没有「战斗中磨损、需要修理」的
 * 公开规则。这里给装备一层耐久：每次受击消耗，耗尽后装备效果减半，
 * 用五铢可以修。数值全是 demo 自创。
 *
 * 纯数据、不进协议：耐久由调用方持有，本文件只做消耗/修复/效果派生。
 */

/** 耐久上限 100（demo 自创） */
export const DURABILITY_MAX = 100
/** 耐久耗尽后装备效果乘数 0.5（demo 自创） */
export const BROKEN_EFFECT_MUL = 0.5

const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0)

/** 受击后的耐久，最低 0。脏当前值归零、脏次数按 0 处理 */
export function wearDurability(current: number, hits: number, perHit = 1): number {
  const cur = num(current)
  const n = num(hits)
  const p = num(perHit)
  const out = cur - Math.floor(n) * p
  return Number.isFinite(out) ? Math.max(0, out) : 0
}

/** 修复后的耐久，不超过 max。脏输入按原值返回 */
export function repairDurability(current: number, amount: number, max: number): number {
  const cur = num(current)
  const amt = num(amount)
  const cap = num(max)
  if (cap <= 0) return 0
  const out = Math.min(cap, cur + amt)
  return Number.isFinite(out) ? out : cur
}

/** 耐久是否耗尽 */
export function isBroken(current: number): boolean {
  return num(current) <= 0
}

/** 耐久耗尽时装备效果减半，否则不变 */
export function durabilityEffectMul(current: number): number {
  return isBroken(current) ? BROKEN_EFFECT_MUL : 1
}
