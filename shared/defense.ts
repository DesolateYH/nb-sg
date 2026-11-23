/**
 * 防御与无视防御。
 *
 * QQ三国 官方只给了机制名，不给公式：阴阳士 20 级幻剑离火「致死 −50/3s，
 * **无视防御**」、游侠 120 级鲲鹏凌九霄「移除**破甲**虚弱」
 * （见 docs/superpowers/reference/qq-sanguo-official-data.md §3.5 / §3.6）。
 * 下面的「体质→防御」「防御/(防御+100)」「60% 减伤上限」全部是
 * **demo 自创**，不假称换算自官方。
 *
 * 纯数据、不进协议：命中端拿施法者的属性现算攻击，受击端拿目标属性现算防御。
 */

import { type Attrs } from './attrs'
import { STATUSES, type StatusInstance } from './status'

/** 每点体质给 0.5 点防御（demo 自创） */
export const DEFENSE_PER_TIZHI = 0.5
/** 减伤半值点（demo 自创）：防御等于 100 时减伤 50% */
export const DEFENSE_HALF = 100
/** 减伤上限 60%（demo 自创，避免堆体质后刀枪不入） */
export const DEFENSE_MITIGATION_CAP = 0.6

const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

/** 该属性的物理防御。脏属性按 0 处理 */
export function defenseOf(attrs: Attrs): number {
  const tizhi = num(attrs && (attrs as unknown as Record<string, unknown>).tizhi)
  return tizhi * DEFENSE_PER_TIZHI
}

/** 减伤率 0~60%。防御越高收益递减，封顶后不再增长 */
export function mitigationOf(defense: number): number {
  const d = num(defense)
  const rate = d / (d + DEFENSE_HALF)
  if (!Number.isFinite(rate)) return 0
  return Math.min(DEFENSE_MITIGATION_CAP, Math.max(0, rate))
}

/**
 * 一次伤害经过防御后的结果。ignoreDefense 是「无视防御」类招式的开关，
 * 打开时伤害逐位不变（官方幻剑离火的机制入口）。
 * 非法伤害归零、非法防御按 0（等于没减伤），不把 NaN 写进血量。
 */
export function applyDefense(damage: number, defense: number, ignoreDefense = false): number {
  const dmg = num(damage)
  if (dmg <= 0 || ignoreDefense) return dmg
  const scaled = dmg * (1 - mitigationOf(defense))
  if (!Number.isFinite(scaled)) return dmg
  return Math.round(scaled)
}

/**
 * 状态列表里拆掉多少防御点数。破甲（defenseDown）同方向取最强的一条，
 * 不相加（与 statusMulOf / moveMulOf 同规则）；到期/未知/脏数据不算。
 */
export function defensePenaltyOf(list: StatusInstance[]): number {
  if (!Array.isArray(list)) return 0
  let best = 0
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (STATUSES[s.id].effect !== 'defenseDown') continue
    if (!Number.isFinite(s.remain) || s.remain <= 0) continue
    if (!Number.isFinite(s.mag) || s.mag <= 0) continue
    best = Math.max(best, s.mag)
  }
  return best
}

/** 目标的有效防御：体质防御减去破甲点数，不低于 0 */
export function effectiveDefenseOf(attrs: Attrs, list: StatusInstance[]): number {
  const d = defenseOf(attrs) - defensePenaltyOf(list)
  return Number.isFinite(d) ? Math.max(0, d) : 0
}
