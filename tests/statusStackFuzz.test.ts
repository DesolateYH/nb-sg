import { describe, it, expect } from 'vitest'
import {
  runStatusOps, statusFuzz, type StackOp,
} from '../shared/statusStackFuzz'
import { STATUSES } from '../shared/status'

describe('statusStackFuzz 状态叠层 fuzz 核心', () => {
  it('按序执行 apply/tick，同名刷新与逐跳递减可复现', () => {
    const ops: StackOp[] = [
      { kind: 'apply', id: 'zhongdu', duration: 5, mag: 3 },
      { kind: 'apply', id: 'zhongdu', duration: 3, mag: 7 },
      { kind: 'tick', dt: 1 },
    ]
    const a = runStatusOps(ops)
    expect(a.statuses).toHaveLength(1)
    expect(a.statuses[0]).toMatchObject({ id: 'zhongdu', remain: 4, mag: 7 })
    expect(a.ticks).toBe(0)
    expect(a.applied).toBe(2)
    expect(runStatusOps(ops)).toEqual(a)
  })

  it('坏操作不抛错、不挂状态，也不污染后续合法操作', () => {
    const ops: StackOp[] = [
      { kind: 'apply', id: 'toString', duration: 5 },
      { kind: 'apply', id: 'nope', duration: 5 },
      { kind: 'apply', id: 'zhongdu', duration: NaN },
      { kind: 'tick', dt: NaN },
      { kind: 'apply', id: 'jiansu', duration: 2, mag: 0.5 },
    ]
    expect(() => runStatusOps(ops)).not.toThrow()
    const r = runStatusOps(ops)
    expect(r.statuses).toHaveLength(1)
    expect(r.statuses[0].id).toBe('jiansu')
    expect(Number.isFinite(r.statuses[0].remain)).toBe(true)
  })

  it('确定性 fuzz 两次逐字一致，字段有限且只用已知状态 id', () => {
    const a = statusFuzz(7, 60)
    const b = statusFuzz(7, 60)
    expect(a).toEqual(b)
    expect(a.ops).toHaveLength(60)
    expect(a.deterministic).toBe(true)
    expect(a.allFinite).toBe(true)
    for (const op of a.ops) {
      if (op.kind === 'apply') {
        expect(Object.prototype.hasOwnProperty.call(STATUSES, op.id)).toBe(true)
        expect(Number.isFinite(op.duration)).toBe(true)
      } else {
        expect(Number.isFinite(op.dt) && op.dt > 0).toBe(true)
      }
    }
    expect(a.remaining).toBeGreaterThanOrEqual(0)
    expect(Number.isFinite(a.ticks)).toBe(true)
  })

  it('坏 seed / 零操作数安全退化，不给 NaN', () => {
    for (const seed of [NaN, Infinity, -1]) {
      const r = statusFuzz(seed, 20)
      expect(r.deterministic).toBe(true)
      expect(r.allFinite).toBe(true)
    }
    const empty = statusFuzz(7, 0)
    expect(empty.ops).toEqual([])
    expect(empty.remaining).toBe(0)
    expect(empty.allFinite).toBe(true)
  })
})
