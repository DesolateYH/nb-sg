/**
 * 快照 self 其余子列的唯一净化口径。
 *
 * Connection 已经守住了 visited / inventory / stats / skillCds 是数组、
 * party / 邀请 id 是字符串、装备与战绩另有净化；但 exp / expNext / wuzhu /
 * attackCd / castRemain / skillCds 这几列此前原样上送：NaN 会把血条与经验条
 * 画成 NaN、非有限 CD 会在重放里毒掉下次出招，而 Reconciler 只能整单丢帧。
 * 这些字段都是服务端的账，坏值没有可恢复信息 —— 入口收敛回安全值比丢帧好。
 *
 * 唯一口径放在 shared/domain，存档恢复与网络入口共用，避免两处各写一遍。
 */

/** 有限、非负、安全整数范围内的数；坏值回退 fallback。 */
export function finiteNonNegative(v: unknown, fallback = 0): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return fallback
  return Math.min(Number.MAX_SAFE_INTEGER, v)
}

/** 冷却数组上限：坏报文不该让客户端一次性建出上百万个槽位。 */
export const MAX_SKILL_CDS = 64

import { EQUIP_PARTS, EQUIPS, emptyEquipped, type Equipped } from '../../equip'
import { isBountyId, type BountyState } from '../../bounty'
import type { Waypoint } from '../../types'

export interface SelfNumericColumns {
  exp: number
  /** 经验条分母，至少为 1 —— 0 会让进度变成 NaN/Infinity */
  expNext: number
  wuzhu: number
  attackCd: number
  castRemain: number
  skillCds: number[]
}

/**
 * 从不可信 self 对象里取出六个数值列。非对象按全坏处理；
 * 合法值逐位保留（含小数），坏项单独归零，不丢整帧。
 */
export function sanitizeSelfNumerics(raw: unknown): SelfNumericColumns {
  const self = raw !== null && typeof raw === 'object'
    ? raw as Record<string, unknown> : {}
  return {
    exp: finiteNonNegative(self.exp),
    expNext: Math.max(1, finiteNonNegative(self.expNext, 1)),
    wuzhu: finiteNonNegative(self.wuzhu),
    attackCd: finiteNonNegative(self.attackCd),
    castRemain: finiteNonNegative(self.castRemain),
    skillCds: Array.isArray(self.skillCds)
      ? self.skillCds.slice(0, MAX_SKILL_CDS).map((n) => finiteNonNegative(n)) : [],
  }
}

/** 装备三部位逐槽校验：必须是真装备 id、且部位对得上，否则空着。 */
export function sanitizeEquippedColumns(raw: unknown): Equipped {
  const out = emptyEquipped()
  if (raw === null || typeof raw !== 'object') return out
  const src = raw as Record<string, unknown>
  for (const part of EQUIP_PARTS) {
    const id = src[part]
    if (typeof id !== 'string') continue
    if (!Object.prototype.hasOwnProperty.call(EQUIPS, id)) continue
    if (EQUIPS[id as keyof typeof EQUIPS]?.part !== part) continue
    out[part] = id as Equipped[typeof part]
  }
  return out
}

/** 悬赏：id 必须是真悬赏，killed 必须是非负安全整数；坏值当没接悬赏。 */
export function sanitizeBountyColumn(raw: unknown): BountyState | null {
  if (raw === null || typeof raw !== 'object') return null
  const src = raw as Record<string, unknown>
  if (!isBountyId(src.id)) return null
  const killed = src.killed
  if (typeof killed !== 'number' || !Number.isInteger(killed)
    || killed < 0 || !Number.isSafeInteger(killed)) return null
  return { id: src.id, killed }
}

/** 锁定目标 id：只会拿去和 playerId 比较、当 Map 键，非字符串/空串收敛回 null。 */
export function sanitizeTargetId(raw: unknown): string | null {
  return typeof raw === 'string' && raw.length > 0 ? raw : null
}

/** 移动落点：坐标会被送进寻路，非有限值收敛回 null（「没有落点」）。 */
export function sanitizeMoveTarget(raw: unknown): Waypoint | null {
  if (raw === null || typeof raw !== 'object') return null
  const src = raw as Record<string, unknown>
  if (typeof src.x !== 'number' || !Number.isFinite(src.x)
    || typeof src.y !== 'number' || !Number.isFinite(src.y)) return null
  return { x: src.x, y: src.y }
}

export interface SelfOptionalColumns {
  equipped: Equipped
  bounty: BountyState | null
  targetId: string | null
  moveTarget: Waypoint | null
}

/** 四类可选列的统一净化，供网络入口一次展开。 */
export function sanitizeSelfOptionals(raw: unknown): SelfOptionalColumns {
  const self = raw !== null && typeof raw === 'object'
    ? raw as Record<string, unknown> : {}
  return {
    equipped: sanitizeEquippedColumns(self.equipped),
    bounty: sanitizeBountyColumn(self.bounty),
    targetId: sanitizeTargetId(self.targetId),
    moveTarget: sanitizeMoveTarget(self.moveTarget),
  }
}

/**
 * 一次净化全部十列，网络入口与 Reconciler 帧守门共用。
 * 对服务端 buildSelf 的真实帧是逐字段恒等的 —— 只修坏值，不改语义。
 */
export function sanitizeSelfFrame(raw: unknown): SelfNumericColumns & SelfOptionalColumns {
  return { ...sanitizeSelfNumerics(raw), ...sanitizeSelfOptionals(raw) }
}
