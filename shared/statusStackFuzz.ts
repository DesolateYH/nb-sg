/**
 * 状态叠层 fuzz —— 用固定种子生成 apply/tick 序列，复核叠层后的读数与确定性。
 *
 * 为什么要单独一层：状态叠层是「同名刷新 + 层数上限 + 触发 + 逐跳」的组合，
 * 单次断言很难覆盖顺序组合。本层只编排既有的 applyStatus / tickStatuses，
 * 用 mulberry32 保证同 seed 同序列、失败可重放；不新增状态 id，不进协议存档。
 *
 * demo 自创的只有操作生成比例与数值范围（官方无 fuzz 口径）。
 */
import {
  STATUSES, applyStatus, tickStatuses, type StatusId, type StatusInstance,
} from './status'

export type StackOp =
  | { kind: 'apply'; id: string; duration: number; mag?: number }
  | { kind: 'tick'; dt: number }

export interface StackTrace {
  statuses: StatusInstance[]
  /** 本次 tick 产生的跳数总和 */
  ticks: number
  applied: number
}

/** 坏操作可能来自外部或带抛错 getter；读不到就当这列不存在 */
function readProp(value: object, key: string): unknown {
  try { return (value as Record<string, unknown>)[key] } catch { return undefined }
}

/** 按序执行一批操作；坏操作跳过，不抛错也不打断后续合法操作 */
export function runStatusOps(ops: readonly StackOp[]): StackTrace {
  const list: StatusInstance[] = []
  let ticks = 0
  let applied = 0
  if (!Array.isArray(ops)) return { statuses: [], ticks: 0, applied: 0 }
  for (const op of ops) {
    if (!op || typeof op !== 'object') continue
    const kind = readProp(op, 'kind')
    if (kind === 'apply') {
      const id = readProp(op, 'id')
      if (typeof id !== 'string') continue
      applyStatus(list, id as StatusId, readProp(op, 'duration') as number, readProp(op, 'mag') as number)
      applied++
    } else if (kind === 'tick') {
      ticks += tickStatuses(list, readProp(op, 'dt') as number).length
    }
  }
  return { statuses: list.map((s) => ({ ...s })), ticks, applied }
}

export interface StatusFuzzReport {
  ops: StackOp[]
  remaining: number
  ticks: number
  applied: number
  deterministic: boolean
  allFinite: boolean
}

function makeRng(seed: number): () => number {
  let a = (Number.isFinite(seed) ? seed : 0) >>> 0
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const IDS = Object.keys(STATUSES).filter((id) => Object.prototype.hasOwnProperty.call(STATUSES, id))

/** 固定种子生成 count 步操作并跑两遍，报告是否逐字一致、读数是否全有限 */
export function statusFuzz(seed: number, count: number): StatusFuzzReport {
  const rng = makeRng(seed)
  const ops: StackOp[] = []
  const total = Number.isFinite(count) && count > 0 ? Math.min(Math.floor(count), 1000) : 0
  for (let i = 0; i < total; i++) {
    if (rng() < 0.6) {
      const id = IDS[Math.floor(rng() * IDS.length) % IDS.length]
      ops.push({ kind: 'apply', id, duration: 0.1 + rng() * 8, mag: rng() * 2 })
    } else {
      ops.push({ kind: 'tick', dt: 0.05 + rng() * 0.5 })
    }
  }
  const a = runStatusOps(ops)
  const b = runStatusOps(ops)
  return {
    ops,
    remaining: a.statuses.length,
    ticks: a.ticks,
    applied: a.applied,
    deterministic: JSON.stringify(a) === JSON.stringify(b),
    allFinite: a.statuses.every((s) => [s.remain, s.mag, s.acc, s.stacks].every(Number.isFinite)),
  }
}

export interface StatusFuzzSweepRow {
  seed: number
  report: StatusFuzzReport
}

/** 多种子批量对照；种子表必须非空且全为有限数，否则返回空 */
export function statusFuzzSweep(
  seeds: readonly number[], count: number,
): StatusFuzzSweepRow[] {
  if (!Array.isArray(seeds) || seeds.length === 0
    || seeds.some((s) => !Number.isFinite(s))) return []
  return seeds.map((seed) => ({ seed, report: statusFuzz(seed, count) }))
}
