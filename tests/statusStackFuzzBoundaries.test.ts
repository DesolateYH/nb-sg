import { describe, it, expect } from 'vitest'
import {
  runStatusOps, statusFuzz, statusFuzzSweep, type StackOp,
} from '../shared/statusStackFuzz'

function hostile(key: string, extra: Record<string, unknown>): StackOp {
  const o: Record<string, unknown> = { ...extra }
  Object.defineProperty(o, key, { enumerable: true, get() { throw new Error(`bad ${key}`) } })
  return o as StackOp
}

describe('statusStackFuzz 极值与敌对操作守门', () => {
  it('操作的 getter 抛错时跳过该步，不把异常带进叠层', () => {
    for (const op of [
      hostile('kind', { id: 'zhongdu', duration: 5 }),
      hostile('id', { kind: 'apply', duration: 5 }),
      hostile('duration', { kind: 'apply', id: 'zhongdu' }),
      hostile('dt', { kind: 'tick' }),
    ]) {
      expect(() => runStatusOps([op])).not.toThrow()
      expect(runStatusOps([op]).statuses).toEqual([])
    }
    // 坏步骤之后合法操作照常生效
    const r = runStatusOps([hostile('kind', {}), { kind: 'apply', id: 'zhongdu', duration: 5 }])
    expect(r.statuses).toHaveLength(1)
  })

  it('极端 seed / count 安全退化，不给 NaN 或无限循环', () => {
    for (const count of [NaN, Infinity, -1, 1e308, Number.MAX_SAFE_INTEGER + 1, 1.5]) {
      const r = statusFuzz(7, count)
      expect(Number.isInteger(r.ops.length)).toBe(true)
      expect(r.allFinite).toBe(true)
      expect(r.deterministic).toBe(true)
    }
    for (const seed of [1e308, Number.MAX_VALUE, -1, NaN, Infinity]) {
      const r = statusFuzz(seed, 10)
      expect(r.deterministic).toBe(true)
      expect(r.allFinite).toBe(true)
    }
  })

  it('批量 sweep 按种子给出确定性报告，坏种子表不查', () => {
    const rows = statusFuzzSweep([1, 2, 3], 20)
    expect(rows).toHaveLength(3)
    expect(rows.map((r) => r.seed)).toEqual([1, 2, 3])
    expect(statusFuzzSweep([1, 2, 3], 20)).toEqual(rows)
    expect(rows.every((r) => r.report.allFinite && r.report.deterministic)).toBe(true)
    for (const bad of [null, undefined, 42, 'x', {}, [NaN, Infinity]]) {
      expect(statusFuzzSweep(bad as any, 20)).toEqual([])
    }
  })

  it('冻结操作表可用，返回状态是副本', () => {
    const ops: readonly StackOp[] = Object.freeze([
      { kind: 'apply', id: 'zhongdu', duration: 4, mag: 2 },
    ])
    expect(() => runStatusOps(ops)).not.toThrow()
    const first = runStatusOps(ops).statuses[0]
    const snap = { ...first }
    ;(first as any).mag = 999
    expect(runStatusOps(ops).statuses[0]).toEqual(snap)
  })
})
