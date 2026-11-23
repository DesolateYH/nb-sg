import { describe, it, expect } from 'vitest'
import { int } from './helpers/arbitraries'
import { checkEquivalent } from './helpers/differential'

describe('differential 对拍基建', () => {
  it('实现与参考等价时 ok', () => {
    const r = checkEquivalent(int(0, 100), (x) => x * 2, (x) => x + x, { seed: 1, runs: 200 })
    expect(r.ok, JSON.stringify(r.error)).toBe(true)
  })

  it('实现与参考不等价时给出反例与 seed', () => {
    const r = checkEquivalent(int(0, 100), (x) => x + 1, (x) => x, { seed: 7, runs: 200 })
    expect(r.ok).toBe(false)
    expect(r.failing).toBeGreaterThanOrEqual(0)
    expect(r.failingIndex).toBe(0)
    expect(r.seed).toBe(7)
  })

  it('自定义 eq（浮点容差）可让近似实现通过', () => {
    const r = checkEquivalent(int(1, 100), (x) => x / 3, (x) => x * 0.3333333333333333, {
      seed: 3, runs: 100, eq: (a, b) => Math.abs(a - b) < 1e-9,
    })
    expect(r.ok, JSON.stringify(r.error)).toBe(true)
  })

  it('实现抛异常算作不等价，不把对拍搞崩', () => {
    const r = checkEquivalent(int(0, 10), () => { throw new Error('boom') }, (x) => x, { seed: 1, runs: 5 })
    expect(r.ok).toBe(false)
    expect(String(r.error)).toContain('boom')
  })

  it('同 seed 可重放同一个反例', () => {
    const go = (seed: number) => checkEquivalent(int(0, 50), (x) => x + 1, (x) => x, { seed, runs: 100 })
    expect(go(11).failing).toBe(go(11).failing)
    expect(go(11).failing).not.toBe(go(12).failing)
  })
})
