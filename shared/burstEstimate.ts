/**
 * 按冷却打满的伤害估算（demo 自创口径，纯派生）。
 *
 * 给定一个基础伤害 power（由调用方按属性算好，这里不重算属性），
 * 估算某职业在 seconds 秒内，已学的伤害招式按各自一轮时长连续出招能打多少。
 * 每招在 0 秒起手一次，之后每隔一轮时长再出一次。
 *
 * 不计暴击、减伤、移动、蓄气打断与招式之间的公共延迟，只用来让玩家比较
 * 「哪几招在一段时间里打得多」，不是精确的战斗模拟。
 */
import { MOVES, skillsOf } from './classes'
import { cycleSecondsOf } from './moveCompare'
import { moveRoleOf } from './moveProfile'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** seconds 秒内，等级 level 已学的伤害招式按冷却连续出招的总伤害。非法输入返回 0 */
export function burstDamageOver(cls: ClassId, level: number, power: number, seconds: number): number {
  if (!hasOwn(MOVES, cls)) return 0
  if (!Number.isFinite(power) || power <= 0) return 0
  if (!Number.isFinite(seconds) || seconds < 0) return 0
  let total = 0
  for (const m of skillsOf(cls, level)) {
    if (moveRoleOf(m.spec) !== '伤害') continue
    const mul = (m.spec as { dmgMul?: unknown }).dmgMul
    const cycle = cycleSecondsOf(m)
    if (typeof mul !== 'number' || !Number.isFinite(mul) || cycle <= 0) continue
    const casts = Math.floor(seconds / cycle) + 1
    total += casts * Math.round(power * mul)
  }
  return total
}
