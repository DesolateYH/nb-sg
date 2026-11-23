/**
 * 格挡（demo 自创）。
 *
 * 概率性的减伤层，与确定性的防御减伤（defense.ts）和回避（accuracy.ts）互补：
 * 回避是「完全没打中」，格挡是「打中了但弹开一部分」。
 * roll 由调用方注入，纯函数可重放。数值全部 demo 自创。
 */

import { type Attrs } from './attrs'

/** 每点体质给 0.5% 格挡率（demo 自创） */
export const BLOCK_PER_TIZHI = 0.005
/** 每点敏捷给 1% 格挡率（demo 自创） */
export const BLOCK_PER_MINJIE = 0.01
/** 格挡率上限 40%（demo 自创） */
export const BLOCK_CHANCE_CAP = 0.4

const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

/** 格挡率 0~40%。脏属性按 0 处理 */
export function blockChanceOf(attrs: Attrs): number {
  const o = attrs && typeof attrs === 'object'
    ? (attrs as unknown as Record<string, unknown>) : {}
  const chance = num(o.tizhi) * BLOCK_PER_TIZHI + num(o.minjie) * BLOCK_PER_MINJIE
  if (!Number.isFinite(chance)) return 0
  return Math.min(BLOCK_CHANCE_CAP, Math.max(0, chance))
}

export interface BlockResult {
  damage: number
  blocked: boolean
}

/**
 * 一次格挡判定。roll 合法区间 [0,1)，小于格挡率即格挡，
 * 伤害按 (1−减伤比例) 缩放；非法 roll/脏输入一律不格挡且伤害保持有效值。
 */
export function resolveBlock(
  damage: number, chance: number, reduction: number, roll: number,
): BlockResult {
  const dmg = num(damage)
  if (!Number.isFinite(chance) || !Number.isFinite(reduction) || !Number.isFinite(roll)
    || roll < 0 || roll > 1) return { damage: dmg, blocked: false }
  const c = Math.min(BLOCK_CHANCE_CAP, Math.max(0, chance))
  if (roll >= c) return { damage: dmg, blocked: false }
  const r = Math.min(1, Math.max(0, reduction))
  // 整数万分比相乘再除：90×0.7 的 double 值是 62.999…，直接 floor 会少算 1
  const keepBasis = 10000 - Math.round(r * 10000)
  const out = Math.floor((dmg * keepBasis) / 10000)
  return { damage: Number.isFinite(out) && out > 0 ? out : 0, blocked: true }
}
