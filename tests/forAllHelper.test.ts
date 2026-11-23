import { describe, it, expect } from 'vitest'
import { mulberry32 } from './helpers/rng'
import { int } from './helpers/arbitraries'
import { forAll } from './helpers/forAll'

describe('forAll property runner（带种子重放 + 收缩）', () => {
  it('性质成立时 ok=true，并回显 seed 与运行次数', () => {
    const r = forAll(int(1, 100), (v) => v >= 1, { seed: 7, runs: 200 })
    expect(r.ok).toBe(true)
    expect(r.seed).toBe(7)
    expect(r.runs).toBe(200)
    expect(r.failing).toBeUndefined()
  })

  it('性质失败时 ok=false，保留反例与错误信息', () => {
    const r = forAll(int(1, 100), (v) => v < 50, { seed: 7, runs: 200 })
    expect(r.ok).toBe(false)
    expect(r.failing).toBeGreaterThanOrEqual(50)
    expect(r.error).toBeInstanceOf(Error)
  })

  it('同 seed 可重放出同一个反例', () => {
    const a = forAll(int(1, 100), (v) => v < 50, { seed: 99, runs: 200 })
    const b = forAll(int(1, 100), (v) => v < 50, { seed: 99, runs: 200 })
    expect(a.failing).toBe(b.failing)
  })

  it('shrink 把大反例收敛到最小失败值', () => {
    const r = forAll(int(1, 1000), (v) => v <= 3, {
      seed: 5,
      runs: 300,
      shrink: (v) => [v - 1, Math.floor(v / 2)].filter((n) => n >= 1),
    })
    expect(r.ok).toBe(false)
    expect(r.failing).toBe(4)
  })

  it('shrink 能采纳 undefined 反例并继续收缩，不把它当停止哨兵', () => {
    const seen: unknown[] = []
    const r = forAll<number | undefined>(() => 8, () => false, {
      seed: 1,
      runs: 1,
      shrink: (v) => {
        seen.push(v)
        return v === 8 ? [undefined] : []
      },
    })
    expect(r.ok).toBe(false)
    expect(seen).toEqual([8, undefined])
  })

  it('predicate 抛异常算作失败而不是把 runner 弄崩', () => {
    const r = forAll(int(1, 10), () => { throw new Error('boom') }, { seed: 1, runs: 5 })
    expect(r.ok).toBe(false)
    expect(String(r.error)).toContain('boom')
  })

  it('反例值恰为 undefined 时仍判失败并保留 error', () => {
    const r = forAll(() => undefined, (v) => v !== undefined, { seed: 7, runs: 10 })
    expect(r.ok).toBe(false)
    expect(r.error).toBeInstanceOf(Error)
    expect(r.failingIndex).toBe(0)
  })

  it('runs=0 时不抽样且 ok=true', () => {
    const r = forAll(int(1, 10), () => false, { seed: 1, runs: 0 })
    expect(r.ok).toBe(true)
    expect(r.runs).toBe(0)
  })

  it('不同 seed 下成立的性质仍然成立', () => {
    for (const seed of [1, 2, 3, 42]) {
      expect(forAll(int(0, 1), (v) => v === 0 || v === 1, { seed, runs: 30 }).ok).toBe(true)
    }
  })
})
