/**
 * 法术抗性（demo 自创）。
 *
 * 物理防御（shared/defense.ts）由体质派生，法术伤害此前没有对应的减伤通道，
 * 法系职业面对爆发毫无还手之力。这里让智力派生魔抗，沿用物防的
 * d/(d+100)、封顶 60% 规则，形成物防/魔抗对称。数值全部 demo 自创。
 *
 * 纯数据、不进协议。
 */

import { type Attrs } from './attrs'

/** 每点智力 0.4 魔抗（demo 自创，略低于体质→物防 0.5） */
export const MAGIC_RESIST_PER_ZHILI = 0.4
/** 减伤半值点 100（demo 自创，与物防同档） */
export const MAGIC_RESIST_HALF = 100
/** 减伤上限 60%（demo 自创） */
export const MAGIC_RESIST_CAP = 0.6

const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

/** 该属性的魔抗。脏属性按 0 处理 */
export function magicResistOf(attrs: Attrs): number {
  const zhili = num(attrs && (attrs as unknown as Record<string, unknown>).zhili)
  return zhili * MAGIC_RESIST_PER_ZHILI
}

/** 魔抗减伤率 0~60% */
export function magicMitigationOf(resist: number): number {
  const r = num(resist)
  const rate = r / (r + MAGIC_RESIST_HALF)
  if (!Number.isFinite(rate)) return 0
  return Math.min(MAGIC_RESIST_CAP, Math.max(0, rate))
}

/** 经过魔抗后的伤害；ignoreResist 为 true 时逐位不变。脏输入不写 NaN */
export function applyMagicResist(damage: number, resist: number, ignoreResist = false): number {
  const dmg = num(damage)
  if (dmg <= 0 || ignoreResist) return dmg
  const scaled = dmg * (1 - magicMitigationOf(resist))
  if (!Number.isFinite(scaled)) return dmg
  return Math.round(scaled)
}
