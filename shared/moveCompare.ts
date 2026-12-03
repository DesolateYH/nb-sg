/**
 * 招式收益对比表（demo 自创口径）。
 *
 * 玩家想比较「哪招打得快」时，把伤害倍率除以一轮时长即可。一轮时长取
 * 冷却 + 蓄气：蓄气是出招前的读条，玩家要等它结束才能开始下一轮，所以计入。
 * 这只是粗略的对比口径，不是官方数据，也不含暴击、属性与目标减伤。
 *
 * 纯派生、不进协议。治疗与增益招式没有伤害倍率，每秒伤害记为 null。
 */
import { MOVES, type MoveDef } from './classes'
import { moveKindLabelOf, moveRoleOf, type MoveRole } from './moveProfile'
import type { ClassId } from './types'

export interface MoveCompareRow {
  name: string
  level: number
  role: MoveRole
  kind: string
  /** 一轮时长（秒）= 冷却 + 蓄气 */
  cycle: number
  /** 每秒伤害倍率，保留两位；非伤害招式为 null */
  perSec: number | null
}

const nonNeg = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0)

/** 一轮时长 = 冷却 + 蓄气。非法数值按 0 */
export function cycleSecondsOf(m: Pick<MoveDef, 'cd' | 'castTime'>): number {
  return nonNeg(m.cd) + nonNeg(m.castTime)
}

/** 每秒伤害倍率。治疗增益等没有 dmgMul 的招式返回 null；一轮时长为 0 时也返回 null */
export function dmgPerSecondOf(m: MoveDef): number | null {
  const spec = m.spec as { dmgMul?: unknown }
  if (moveRoleOf(m.spec) !== '伤害' || typeof spec.dmgMul !== 'number') return null
  const cycle = cycleSecondsOf(m)
  if (cycle <= 0 || !Number.isFinite(spec.dmgMul)) return null
  // 用「百分之一」的整数做除法再取整：1.65 ÷ 6 = 0.275 这种恰好落在半数上的值，
  // 直接用浮点会因 0.275×100 = 27.499… 被舍成 0.27。
  const mulH = Math.round(spec.dmgMul * 100)
  const cycleH = Math.round(cycle * 100)
  if (cycleH <= 0) return null
  return Math.round((mulH * 100) / cycleH) / 100
}

/** 一个职业技能栏的对比表，按等级升序。未知职业返回空表 */
export function moveCompareRows(cls: ClassId): MoveCompareRow[] {
  if (!Object.prototype.hasOwnProperty.call(MOVES, cls)) return []
  return MOVES[cls].moves.map((m) => ({
    name: m.name,
    level: m.level,
    role: moveRoleOf(m.spec),
    kind: moveKindLabelOf(m.spec),
    cycle: cycleSecondsOf(m),
    perSec: dmgPerSecondOf(m),
  }))
}
