/**
 * DoT 扩散（demo 自创）。
 *
 * 中毒/追魂这类持续伤害在某次跳动的瞬间，把一部分强度传给附近目标——
 * 群怪里一发毒箭连锁开来的手感。官方没有明文规则，比例与时长都是 demo 自创。
 * 本文件只产出「可挂到别人身上的 StatusApply」，目标筛选由调用方复用
 * shared/splash.ts 的圆形判定完成。
 */

import { type StatusApply, type StatusId, type StatusInstance } from './status'

/** 扩散强度 = 原强度 × 比例，比例夹在 0~1，向下取整。脏输入归零 */
export function spreadDoTMagnitude(mag: number, ratio: number): number {
  if (!Number.isFinite(mag) || mag <= 0 || !Number.isFinite(ratio)) return 0
  const r = Math.min(1, Math.max(0, ratio))
  const out = Math.floor(mag * r)
  return Number.isFinite(out) && out > 0 ? out : 0
}

/**
 * 从一条存活的 DoT 生成一份扩散用的 applies。
 * 来源不匹配、已到期、mag/时长脏读数或扩散后强度为 0 时返回 null。
 * 时长取来源的剩余秒数（毒不会因扩散而凭空续命）。
 */
export function spreadStatusFrom(
  source: StatusInstance, id: StatusId, ratio: number,
): StatusApply | null {
  if (!source || typeof source !== 'object' || source.id !== id) return null
  if (!Number.isFinite(source.remain) || source.remain <= 0) return null
  if (!Number.isFinite(source.mag) || source.mag <= 0) return null
  if (!Number.isFinite(ratio)) return null
  const mag = spreadDoTMagnitude(source.mag, ratio)
  if (mag <= 0) return null
  return { id, duration: source.remain, mag }
}
