/**
 * 嘲讽（demo 自创）。
 *
 * 坦克职业最核心的「拉怪」手段官方没有在状态表里给出，但游戏里有大量
 * 吸引仇恨的设计意图。这里把嘲讽做成一个自身增益：带着它时，敌人的
 * 目标选择被强制指向自己。纯数据、不进协议。
 */

import { STATUSES, type StatusInstance } from './status'

/** 身上是否有活着的嘲讽状态 */
export function hasTaunt(list: StatusInstance[]): boolean {
  if (!Array.isArray(list)) return false
  return list.some((s) => !!s && typeof s.id === 'string'
    && Object.prototype.hasOwnProperty.call(STATUSES, s.id)
    && STATUSES[s.id].effect === 'taunt'
    && Number.isFinite(s.remain) && s.remain > 0)
}

/**
 * 敌人应该强制锁定的目标 id。带嘲讽时返回自己，否则返回 null（调用方保持
 * 原有目标选择逻辑）。自己 id 非法时也返回 null，不让脏输入造出幽灵目标。
 */
export function forcedTargetId(selfId: string, selfStatuses: StatusInstance[]): string | null {
  if (typeof selfId !== 'string' || selfId.length === 0) return null
  return hasTaunt(selfStatuses) ? selfId : null
}
