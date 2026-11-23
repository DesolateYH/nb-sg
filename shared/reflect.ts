/**
 * 反伤（荆棘）。
 *
 * QQ三国 官方没有「反伤」这个状态名；但唤灵真言灵障「伤害部分转换为可吸收
 * 伤害的护盾」（reference §3）说明原作有受击转化的思路。本文件把这个思路
 * 做成 **demo 自创** 的反伤：状态 mag 是反伤比例（0.3 = 弹回 30%）。
 *
 * 纯数据、不进协议：受击端拿目标状态列表与本次伤害现算。
 */

import { STATUSES, type StatusInstance } from './status'

/**
 * 本次受击弹回多少伤害。多条反伤取最强的一条、不相加
 *（与 statusMulOf 的同方向规则一致）；到期/未知/脏数据不算。
 * 结果向下取整，负伤害或非法比例一律 0。
 */
export function reflectDamageOf(list: StatusInstance[], incoming: number): number {
  if (!Number.isFinite(incoming) || incoming <= 0) return 0
  if (!Array.isArray(list)) return 0
  let best = 0
  for (const s of list) {
    if (!s || typeof s.id !== 'string'
      || !Object.prototype.hasOwnProperty.call(STATUSES, s.id)) continue
    if (STATUSES[s.id].effect !== 'reflect') continue
    if (!Number.isFinite(s.remain) || s.remain <= 0) continue
    if (!Number.isFinite(s.mag) || s.mag <= 0) continue
    best = Math.max(best, s.mag)
  }
  const out = Math.floor(incoming * best)
  return Number.isFinite(out) && out > 0 ? out : 0
}
