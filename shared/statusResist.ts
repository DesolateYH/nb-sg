/**
 * 状态抗性（demo 自创）。
 *
 * 与「免疫」（完全挡住控制清单）不同，抗性是按比例缩短**所有**异常的
 * 持续时间：抗性 50% 时，一个 10 秒的中毒只挂 5 秒。
 * 官方只有免疫减速的明文，没有抗性公式，数值与规则都是 demo 自创。
 *
 * 纯数据、不进协议：受击端拿自身状态列表算缩减后的时长。
 */

import { STATUSES, type StatusInstance } from './status'

/** 抗性上限 80%（demo 自创，留一线让控制仍生效） */
export const RESIST_CAP = 0.8

/** 取身上最强的一条抗性；同方向不相加，到期/未知/脏数据不算 */
export function resistRatioOf(list: StatusInstance[]): number {
  if (!Array.isArray(list)) return 0
  let best = 0
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (STATUSES[s.id].effect !== 'statusResist') continue
    if (!Number.isFinite(s.remain) || s.remain <= 0) continue
    if (!Number.isFinite(s.mag) || s.mag <= 0) continue
    best = Math.max(best, s.mag)
  }
  return Number.isFinite(best) ? Math.min(RESIST_CAP, Math.max(0, best)) : 0
}

/** 异常时长按抗性缩短。脏时长返回 0，结果不为负 */
export function resistDuration(duration: number, list: StatusInstance[]): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0
  const out = duration * (1 - resistRatioOf(list))
  return Number.isFinite(out) && out > 0 ? out : 0
}
