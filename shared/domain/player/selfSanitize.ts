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

/** 十列的稳定顺序，报告与文案都按它排，便于日志比对。 */
export const SELF_COLUMNS = [
  'exp', 'expNext', 'wuzhu', 'attackCd', 'castRemain', 'skillCds',
  'equipped', 'bounty', 'targetId', 'moveTarget',
] as const

export type SelfColumn = (typeof SELF_COLUMNS)[number]

export interface SelfRepairReport {
  /** 被净化的列名 */
  repaired: SelfColumn[]
  kept: number
  total: number
  ok: boolean
}

/** 连未知键一起比：净化会丢掉新服务端多发的键，那也是「改过」。 */
function sameShape(raw: unknown, safe: unknown): boolean {
  if (raw === null || typeof raw !== 'object') return safe === null
  if (safe === null || typeof safe !== 'object') return false
  const a = raw as Record<string, unknown>
  const b = safe as Record<string, unknown>
  const ka = Object.keys(a).sort()
  const kb = Object.keys(b).sort()
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k])
}

function sameColumn(col: SelfColumn, raw: unknown, safe: unknown): boolean {
  if (col === 'skillCds') {
    if (!Array.isArray(raw)) return false
    const out = safe as number[]
    return raw.length === out.length && raw.every((v, i) => v === out[i])
  }
  if (col === 'equipped' || col === 'bounty' || col === 'moveTarget') {
    return sameShape(raw, safe)
  }
  return raw === safe
}

/**
 * 修复报告：逐列比较原值与净化值。只报告真正被改的列，
 * 供坏快照诊断与「是不是服务端又发了新格式」的判断用 —— 不进协议。
 */
export function selfRepairReport(raw: unknown): SelfRepairReport {
  // 整个 self 不是对象时十列全缺，直接全报修复，不靠逐列比较兜。
  if (raw === null || typeof raw !== 'object') {
    return {
      repaired: [...SELF_COLUMNS], kept: 0, total: SELF_COLUMNS.length, ok: false,
    }
  }
  const src = raw as Record<string, unknown>
  const safe = sanitizeSelfFrame(src) as unknown as Record<string, unknown>
  const repaired: SelfColumn[] = []
  for (const col of SELF_COLUMNS) {
    if (!sameColumn(col, src[col], safe[col])) repaired.push(col)
  }
  return {
    repaired,
    kept: SELF_COLUMNS.length - repaired.length,
    total: SELF_COLUMNS.length,
    ok: repaired.length === 0,
  }
}

/** 报告文案：正常一句话，损坏则列出修复列，便于贴日志/工单。 */
export function selfRepairText(rep: SelfRepairReport): string {
  if (rep.ok) return `快照 self ${rep.total} 列正常`
  return `快照 self 已修复 ${rep.repaired.length} 列：${rep.repaired.join('、')}`
}

/** 嵌套结构里是否藏着 NaN/Infinity；深度上限挡住自引用对象。 */
export function hasNonFinite(v: unknown, depth = 0): boolean {
  if (depth > 8) return false
  if (typeof v === 'number') return !Number.isFinite(v)
  if (Array.isArray(v)) return v.some((x) => hasNonFinite(x, depth + 1))
  if (v !== null && typeof v === 'object') {
    return Object.values(v as Record<string, unknown>).some((x) => hasNonFinite(x, depth + 1))
  }
  return false
}

const AUDIT_SAMPLES: readonly unknown[] = [
  {
    exp: 12, expNext: 100, wuzhu: 30, attackCd: 0.5, castRemain: 0.2,
    skillCds: [0, 1, 2, 3, 4, 5, 6], equipped: { weapon: 'tiejian', armor: null, accessory: 'yupei' },
    bounty: { id: 'zhuyeqing', killed: 2 }, targetId: 'm1', moveTarget: { x: 1, y: 2 },
  },
  {
    exp: null, expNext: 0, wuzhu: 'x', attackCd: NaN, castRemain: Infinity,
    skillCds: [1, null, '3'], equipped: { weapon: 'bujia' },
    bounty: { id: '__proto__', killed: -1 }, targetId: 42, moveTarget: { x: NaN, y: 0 },
  },
  null, undefined, 42, 'self', [], {},
]

export interface SelfSanitizeAudit {
  ok: boolean
  problems: string[]
}

/**
 * 净化器不变量审计：对一批样本验证「不抛错、十列齐全、无 NaN、
 * 幂等、不与输入共享容器引用、报告列数自洽」。可注入样本以自证有效性。
 */
export function auditSelfSanitizer(samples: readonly unknown[] = AUDIT_SAMPLES): SelfSanitizeAudit {
  const problems: string[] = []
  samples.forEach((sample, i) => {
    let out: ReturnType<typeof sanitizeSelfFrame>
    try {
      out = sanitizeSelfFrame(sample)
    } catch {
      problems.push(`样本 ${i} 净化抛错`)
      return
    }
    if (Object.keys(out).length !== SELF_COLUMNS.length) problems.push(`样本 ${i} 列数不全`)
    if (hasNonFinite(out)) problems.push(`样本 ${i} 输出含非有限数`)
    try {
      if (JSON.stringify(sanitizeSelfFrame(out)) !== JSON.stringify(out)) {
        problems.push(`样本 ${i} 净化不幂等`)
      }
    } catch {
      problems.push(`样本 ${i} 幂等检查抛错`)
    }
    if (sample !== null && typeof sample === 'object') {
      const src = sample as Record<string, unknown>
      for (const col of ['skillCds', 'equipped', 'bounty', 'moveTarget'] as const) {
        const v = src[col]
        if (v !== null && typeof v === 'object' && (out[col] as unknown) === v) {
          problems.push(`样本 ${i} ${col} 与输入共享引用`)
        }
      }
    }
    const rep = selfRepairReport(sample)
    if (rep.total !== SELF_COLUMNS.length || rep.repaired.length > rep.total
      || rep.kept !== rep.total - rep.repaired.length) {
      problems.push(`样本 ${i} 修复报告不自洽`)
    }
  })
  return { ok: problems.length === 0, problems }
}
