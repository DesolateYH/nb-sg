import { describe, it, expect } from 'vitest'
import { mulberry32, withSeed } from './helpers/rng'

describe('seeded RNG（fuzz 可复现基建）', () => {
  it('同种子产出完全相同的序列', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    const seqA = Array.from({ length: 12 }, () => a.next())
    const seqB = Array.from({ length: 12 }, () => b.next())
    expect(seqA).toEqual(seqB)
  })

  it('不同种子产出不同序列', () => {
    const a = Array.from({ length: 8 }, mulberry32(1).next)
    const b = Array.from({ length: 8 }, mulberry32(2).next)
    expect(a).not.toEqual(b)
  })

  it('next 永远落在 [0,1) 且为有限数', () => {
    const r = mulberry32(0)
    for (let i = 0; i < 2000; i++) {
      const v = r.next()
      expect(Number.isFinite(v)).toBe(true)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('int(min,max) 含两端且不越界', () => {
    const r = mulberry32(7)
    const seen = new Set<number>()
    for (let i = 0; i < 500; i++) {
      const v = r.int(3, 9)
      expect(Number.isInteger(v)).toBe(true)
      expect(v).toBeGreaterThanOrEqual(3)
      expect(v).toBeLessThanOrEqual(9)
      seen.add(v)
    }
    expect(seen.has(3)).toBe(true)
    expect(seen.has(9)).toBe(true)
  })

  it('pick 只返回入数组里的元素；空数组明确报错', () => {
    const r = mulberry32(11)
    const items = ['a', 'b', 'c'] as const
    for (let i = 0; i < 50; i++) expect(items).toContain(r.pick(items))
    expect(() => mulberry32(1).pick([])).toThrow(/empty/)
  })

  it('withSeed 让整段 fuzz 可凭种子重放', () => {
    const run = (seed: number) => withSeed(seed, (r) => Array.from({ length: 6 }, () => r.int(0, 99)))
    expect(run(2024)).toEqual(run(2024))
    expect(run(2024)).not.toEqual(run(2025))
  })

  it('种子不是合法 uint32 时也确定且不产 NaN', () => {
    for (const seed of [-1, 0, 1.5, Number.MAX_SAFE_INTEGER]) {
      const r = mulberry32(seed)
      const v = r.next()
      expect(Number.isFinite(v)).toBe(true)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})
