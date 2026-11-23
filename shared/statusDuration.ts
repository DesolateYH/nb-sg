/**
 * 状态时长延长（demo 自创）。
 *
 * 官方有「摄魂刷新」这类时序操作（唤灵 150 级罡风唤雪铃），但没有
 * 「把已有异常续长 N 秒」的通用机制。本文件提供一层纯数据原语，
 * 让后续招式可以按需延长指定异常的剩余时间。
 */

import { type StatusId, type StatusInstance } from './status'

/** 读某状态的剩余秒数。不存在、已到期、脏读数一律为 0 */
export function statusRemainOf(list: StatusInstance[], id: StatusId): number {
  if (!Array.isArray(list)) return 0
  for (const s of list) {
    if (!s || s.id !== id) continue
    return Number.isFinite(s.remain) && s.remain > 0 ? s.remain : 0
  }
  return 0
}

/**
 * 把 ids 里那些还活着的状态各延长 seconds 秒（就地改 remain）。
 * 到期状态不复活；秒数非法或 ids 非数组时什么都不做。
 */
export function extendStatuses(
  list: StatusInstance[], ids: readonly StatusId[], seconds: number,
): void {
  if (!Array.isArray(list) || !Array.isArray(ids)
    || !Number.isFinite(seconds) || seconds <= 0) return
  for (const s of list) {
    if (!s || typeof s.id !== 'string') continue
    if (!(ids as readonly string[]).includes(s.id)) continue
    if (!Number.isFinite(s.remain) || s.remain <= 0) continue
    s.remain += seconds
  }
}
