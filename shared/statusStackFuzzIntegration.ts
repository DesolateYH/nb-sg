/**
 * 状态叠层 fuzz 的既有模块接线 —— 覆盖率、读取函数与人物页状态行。
 *
 * 为什么单独一层：fuzz 自己说「全绿」不算数，必须把叠层结果交给真正的
 * 状态读取 / 呈现函数消费一遍，确认没有 NaN 文案、没有抛错、id 都来自既有
 * 状态目录。本层只做拼装与断言数据，不改任何既有状态模块，不进协议存档。
 */
import {
  STATUSES, cloneStatuses, knownStatuses, moveMulOf, damageTakenMulOf,
  type StatusEffect,
} from './status'
import { statusFuzz, runStatusOps } from './statusStackFuzz'
import { statusRows } from '../client/ui/statusInfo'

export interface FuzzCoverage {
  ids: string[]
  effects: StatusEffect[]
}

/** 覆盖率：只统计 fuzz 生成的操作 id 与它们在既有目录里的效果 */
export function statusFuzzCoverage(seed: number, count: number): FuzzCoverage {
  const { ops } = statusFuzz(seed, count)
  const ids = [...new Set(ops
    .filter((op) => op.kind === 'apply')
    .map((op) => (op as { id: string }).id))]
  const effects = [...new Set(ids
    .filter((id) => Object.prototype.hasOwnProperty.call(STATUSES, id))
    .map((id) => STATUSES[id as keyof typeof STATUSES].effect))]
  return { ids, effects }
}

export interface FuzzReaderCheck {
  count: number
  cloneOk: boolean
  knownOk: boolean
  moveMul: number
  damageTakenMul: number
}

/** 把叠层结果交给既有读取函数：克隆、已知 id 过滤、乘算读取都不抛错 */
export function statusFuzzReaderCheck(seed: number, count: number): FuzzReaderCheck {
  const final = runStatusOps(statusFuzz(seed, count).ops)
  const clone = cloneStatuses(final.statuses)
  return {
    count: final.statuses.length,
    cloneOk: JSON.stringify(clone) === JSON.stringify(final.statuses),
    knownOk: knownStatuses(final.statuses).length === final.statuses.length,
    moveMul: moveMulOf(final.statuses),
    damageTakenMul: damageTakenMulOf(final.statuses),
  }
}

export interface FuzzViewCheck {
  rows: number
  texts: string[]
}

/** 把叠层结果接进人物页状态行，文本不泄漏 NaN / undefined */
export function statusFuzzViewCheck(seed: number, count: number): FuzzViewCheck {
  const final = runStatusOps(statusFuzz(seed, count).ops)
  const rows = statusRows(final.statuses as any)
  return {
    rows: rows.length,
    texts: rows.map((r) => `${r.name} ${r.remain} ${r.desc}`),
  }
}
