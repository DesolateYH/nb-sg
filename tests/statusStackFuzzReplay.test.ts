import { describe, it, expect } from 'vitest'
import {
  fuzzDigest, fuzzGolden, fuzzReplayCheck, fuzzDigestText,
} from '../shared/statusStackFuzzReplay'

describe('statusStackFuzzReplay 叠层 fuzz 确定性回放', () => {
  it('摘要确定、可区分不同 seed / count，坏参数不抛错', () => {
    const d = fuzzDigest(7, 60)
    expect(Number.isInteger(d) && d >= 0).toBe(true)
    expect(fuzzDigest(7, 60)).toBe(d)
    expect(fuzzDigest(8, 60)).not.toBe(d)
    expect(fuzzDigest(7, 61)).not.toBe(d)
    for (const [seed, count] of [[NaN, 60], [7, NaN], [-1, 0], [Infinity, -1]] as const) {
      expect(() => fuzzDigest(seed, count)).not.toThrow()
      expect(Number.isInteger(fuzzDigest(seed, count))).toBe(true)
    }
  })

  it('golden 表按种子建键，坏种子表给空对象', () => {
    const g = fuzzGolden([1, 2, 3], 20)
    expect(Object.keys(g)).toEqual(['1', '2', '3'])
    expect(g['1']).toBe(fuzzDigest(1, 20))
    expect(fuzzGolden([1, 2, 3], 20)).toEqual(g)
    for (const bad of [null, undefined, 42, 'x', [], [NaN, Infinity]]) {
      expect(fuzzGolden(bad as any, 20)).toEqual({})
    }
  })

  it('回放校验逐字比对，坏摘要一律不通过', () => {
    const d = fuzzDigest(7, 60)
    expect(fuzzReplayCheck(7, 60, d)).toBe(true)
    expect(fuzzReplayCheck(7, 60, d + 1)).toBe(false)
    for (const bad of [NaN, Infinity, -1, 1.5, 'x', null]) {
      expect(fuzzReplayCheck(7, 60, bad as any)).toBe(false)
    }
  })

  it('摘要文案为十六进制，坏摘要给空串', () => {
    const text = fuzzDigestText(fuzzDigest(7, 60))
    expect(text).toMatch(/^回放摘要 [0-9a-f]+$/)
    for (const bad of [NaN, Infinity, -1, 1.5, 'x' as any]) expect(fuzzDigestText(bad)).toBe('')
  })
})
