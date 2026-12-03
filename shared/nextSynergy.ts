/**
 * 下一条协同的解锁等级（纯派生）。
 *
 * 一条协同要求前后两招都学会，所以它的解锁等级 = 两招等级的较大值。
 * 这里找出所有尚未解锁的协同里最低的那个等级，告诉玩家「再升到几级会多一条协同」。
 * 与 shared/skillSynergy.ts 的协同表共用数据，不另存。
 */
import { MOVES } from './classes'
import { synergyOf, synergyUnlockedOf } from './skillSynergy'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 下一条协同的解锁等级说明。没有更多协同返回「暂无更多招式协同」，未知职业返回空串 */
export function nextSynergyLine(cls: ClassId, level: number): string {
  if (!hasOwn(MOVES, cls)) return ''
  const lv = Number.isFinite(level) ? Math.max(1, level) : 1
  const levelOf = (name: string): number =>
    MOVES[cls].moves.find((m) => m.name === name)?.level ?? Infinity
  const unlocked = new Set(synergyUnlockedOf(cls, lv).map((s) => `${s.from}>${s.to}>${s.status}>${s.kind}`))
  let best = Infinity
  for (const s of synergyOf(cls)) {
    if (unlocked.has(`${s.from}>${s.to}>${s.status}>${s.kind}`)) continue
    const need = Math.max(levelOf(s.from), levelOf(s.to))
    if (need > lv && need < best) best = need
  }
  if (!Number.isFinite(best)) return '暂无更多招式协同'
  return `${best} 级可解锁一条招式协同`
}
