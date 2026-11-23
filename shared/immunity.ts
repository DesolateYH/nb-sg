/**
 * 控制免疫。
 *
 * QQ三国 官方唤灵 110 级云篆玄灵阵明文「阵内友方……免疫减速」
 *（reference §3），游侠 120 级鲲鹏凌九霄也有「移除破甲虚弱」这类解除减益。
 * 本 demo 把它推广成一层状态免疫：**免疫控制/减速，不免疫伤害**。
 * 免疫清单是 demo 自创的归类，不是官方原文。
 *
 * 纯数据、不进协议：受击端拿自身状态列表过滤即将挂上的异常。
 */

import { STATUSES, type StatusApply, type StatusId, type StatusInstance } from './status'

/** 被免疫牢牢挡住的控制/减速类状态。伤害类 DoT 不在其中 */
export const IMMUNE_TARGETS: readonly StatusId[] = [
  'hunmi', 'xuanyun', 'fuzu', 'jiansu', 'huanmeng',
]

function immuneActive(list: StatusInstance[]): boolean {
  if (!Array.isArray(list)) return false
  return list.some((s) => !!s && typeof s.id === 'string'
    && Object.prototype.hasOwnProperty.call(STATUSES, s.id)
    && STATUSES[s.id].effect === 'controlImmune'
    && Number.isFinite(s.remain) && s.remain > 0)
}

/** 目标是否免疫某个状态。只有活着的免疫状态和清单内的 id 才算 */
export function isImmuneTo(list: StatusInstance[], id: StatusId): boolean {
  if (!immuneActive(list)) return false
  return (IMMUNE_TARGETS as readonly string[]).includes(id)
}

/**
 * 过滤一批即将挂上的状态，丢掉被免疫的那些。
 * 输入可以是外部 applies（存档/协议），非数组按空处理。
 */
export function filterImmuneApplies(
  list: StatusInstance[], applies: StatusApply[] | undefined,
): StatusApply[] {
  if (!Array.isArray(applies)) return []
  if (!immuneActive(list)) return applies.filter((a) => !!a && typeof a.id === 'string')
  return applies.filter((a) => !!a && typeof a.id === 'string' && !isImmuneTo(list, a.id))
}
