import { describe, it, expect } from 'vitest'
import { bumpStat } from '../shared/stats'

describe('bumpStat', () => {
  it('普通计数正常 +1', () => {
    expect(bumpStat(0)).toBe(1)
    expect(bumpStat(41)).toBe(42)
  })

  it('逼近安全整数上限时封顶，不让战绩变虚数', () => {
    expect(bumpStat(Number.MAX_SAFE_INTEGER)).toBe(Number.MAX_SAFE_INTEGER)
    expect(Number.isSafeInteger(bumpStat(Number.MAX_SAFE_INTEGER - 1))).toBe(true)
  })

  it('坏值归一成 1，不传播 NaN / 负数', () => {
    expect(bumpStat(NaN)).toBe(1)
    expect(bumpStat(Infinity)).toBe(Number.MAX_SAFE_INTEGER)
    expect(bumpStat(-5)).toBe(1)
  })
})
