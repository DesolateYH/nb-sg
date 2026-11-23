/**
 * 命中与回避。
 *
 * QQ三国 官方明确有命中/回避两条数值：游侠 15 级飞羽弩箭「颤栗，命中率 −10」、
 * 仙术士 10 级燕行术「轻灵，回避 +8」、15 级凝神静心「破邪，命中 +40」
 * （见 docs/superpowers/reference/qq-sanguo-official-data.md §3.5 / §3.6）。
 * 但官方**从不公布基础命中率或点数→百分比的换算**，所以下面两个系数是
 * **demo 自创**：基础 90%，每点 1 个百分点，下限 5%、上限 100%。
 *
 * 只放纯数据函数：roll 由调用方注入，两端可重放，不进协议。
 */

import { STATUSES, type StatusInstance } from './status'

/** 基础命中率 90%（demo 自创） */
export const HIT_BASE = 0.9
/** 每点命中/回避对应 1 个百分点（demo 自创） */
export const HIT_PER_POINT = 0.01
/** 命中率下限 5%，再高的回避也留一线生机（demo 自创） */
export const HIT_MIN = 0.05
/** 命中率上限 100% */
export const HIT_MAX = 1

const num = (v: unknown): number =>
  (typeof v === 'number' && Number.isFinite(v) ? v : 0)

/** 命中率，0.05~1。accuracy/evasion 是官方那种点数，不是百分比 */
export function hitChanceOf(accuracy: number, evasion: number): number {
  const chance = HIT_BASE + (num(accuracy) - num(evasion)) * HIT_PER_POINT
  if (!Number.isFinite(chance)) return HIT_BASE
  return Math.min(HIT_MAX, Math.max(HIT_MIN, chance))
}

/** 一次攻击是否命中。roll 来自注入的随机数，与 resolveCrit 同一套约定 */
export function resolveHit(accuracy: number, evasion: number, roll: number): boolean {
  // roll 是概率采样，合法区间 [0,1)。负数虽是有限数，却永远小于命中率下限，
  // 不拦的话脏输入会变成「必中」；大于 1 同理自然是未命中。
  if (!Number.isFinite(roll) || roll < 0) return false
  return roll < hitChanceOf(accuracy, evasion)
}

/**
 * 从状态列表汇总命中点数增减。破邪（accuracyUp）为正、颤栗（accuracyDown）为负，
 * 相抵后交给 hitChanceOf。只认目录里已知、还活着、mag 有限的状态；
 * 存档/快照带来的未知 id 不能偷偷把命中拉到 0 或 Infinity。
 */
export function accuracyFromStatuses(list: StatusInstance[]): number {
  if (!Array.isArray(list)) return 0
  let total = 0
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (!Number.isFinite(s.remain) || s.remain <= 0) continue
    const effect = STATUSES[s.id].effect
    if (effect !== 'accuracyUp' && effect !== 'accuracyDown') continue
    if (!Number.isFinite(s.mag)) continue
    const stacks = Number.isFinite(s.stacks) && s.stacks >= 1
      ? Math.min(Math.floor(s.stacks), STATUSES[s.id].maxStacks ?? 1) : 1
    total += s.mag * stacks * (effect === 'accuracyUp' ? 1 : -1)
  }
  return Number.isFinite(total) ? total : 0
}

/** 从状态列表汇总回避点数。目前只有轻灵（evasionUp）一条 */
export function evasionFromStatuses(list: StatusInstance[]): number {
  if (!Array.isArray(list)) return 0
  let total = 0
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (!Number.isFinite(s.remain) || s.remain <= 0) continue
    if (STATUSES[s.id].effect !== 'evasionUp') continue
    if (!Number.isFinite(s.mag)) continue
    const stacks = Number.isFinite(s.stacks) && s.stacks >= 1
      ? Math.min(Math.floor(s.stacks), STATUSES[s.id].maxStacks ?? 1) : 1
    total += s.mag * stacks
  }
  return Number.isFinite(total) ? total : 0
}
