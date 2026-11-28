/**
 * 对话条件求值 —— 对话树选项背后的纯判据：上下文数值与门槛比较。
 *
 * 上下文外部传入；纯数据、两端现算、不进协议存档。比较符与门槛 demo 自创。
 */
export type ConditionKind = 'level' | 'talks' | 'kills' | 'visited' | 'reputation'
export type CompareOp = '>=' | '>' | '<=' | '==' | '<'

export interface Condition {
  kind: ConditionKind | string
  op: CompareOp | string
  value: number
}

export interface CondCtx {
  level: number
  talks: number
  kills: number
  visited: number
  reputation: number
}

export const CONDITION_KINDS: readonly ConditionKind[] = [
  'level', 'talks', 'kills', 'visited', 'reputation',
] as const

const KINDS = new Set<string>(CONDITION_KINDS)
const OPS = new Set<string>(['>=', '>', '<=', '==', '<'])

export function isKnownKind(v: unknown): boolean {
  return typeof v === 'string' && KINDS.has(v)
}

const cleanNum = (v: unknown): number => {
  if (typeof v === 'number') {
    return Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0
  }
  if (Array.isArray(v)) return v.length
  return 0
}

/** 净化上下文：坏数值归零，数组取长度 */
export function cleanCtx(c: CondCtx | null | undefined): CondCtx {
  if (!c || typeof c !== 'object') {
    return { level: 0, talks: 0, kills: 0, visited: 0, reputation: 0 }
  }
  return {
    level: cleanNum(c.level),
    talks: cleanNum(c.talks),
    kills: cleanNum(c.kills),
    visited: cleanNum(c.visited),
    reputation: cleanNum(c.reputation),
  }
}

/** 单条判据求值；判据形状不合法一律为假 */
export function evaluate(cond: Condition | null | undefined, ctx: CondCtx): boolean {
  if (!cond || typeof cond !== 'object') return false
  if (!isKnownKind(cond.kind)) return false
  if (typeof cond.op !== 'string' || !OPS.has(cond.op)) return false
  if (!Number.isSafeInteger(cond.value) || cond.value < 0) return false
  const cur = cleanCtx(ctx)[cond.kind as ConditionKind]
  const v = cond.value
  switch (cond.op) {
    case '>=': return cur >= v
    case '>': return cur > v
    case '<=': return cur <= v
    case '==': return cur === v
    case '<': return cur < v
    default: return false
  }
}

/** 一组判据：全部成立才为真，空表为真 */
export function evaluateAll(conds: readonly Condition[] | null | undefined, ctx: CondCtx): boolean {
  if (!Array.isArray(conds)) return true
  for (const c of conds) if (!evaluate(c, ctx)) return false
  return true
}

/** 判据的一行说明，未知判据给空串 */
export function conditionText(cond: Condition | null | undefined): string {
  if (!cond || !isKnownKind(cond.kind) || typeof cond.op !== 'string' || !OPS.has(cond.op)) return ''
  return `${cond.kind} ${cond.op} ${cond.value}`
}
