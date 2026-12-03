import { describe, expect, it } from 'vitest'
import { rangeBandCountsOf, rangeBandOf } from '../shared/rangeBand'

describe('rangeBand 射程分段（demo 自创阈值）', () => {
  it('90 以内近距，160 以内中距，更远为远距', () => {
    expect(rangeBandOf(60)).toBe('近距')
    expect(rangeBandOf(120)).toBe('中距')
    expect(rangeBandOf(264)).toBe('远距')
    expect(rangeBandOf(90)).toBe('近距')
    expect(rangeBandOf(91)).toBe('中距')
    expect(rangeBandOf(160)).toBe('中距')
    expect(rangeBandOf(161)).toBe('远距')
  })

  it('非正或非法射程不归段', () => {
    expect(rangeBandOf(0)).toBeNull()
    expect(rangeBandOf(NaN)).toBeNull()
    expect(rangeBandOf(-5)).toBeNull()
  })

  it('剑侍 25 级前的技能栏按射程分段计数，自身范围招式不计', () => {
    expect(rangeBandCountsOf('jianshi', 25)).toBe('近距 4 · 中距 2 · 远距 0')
  })

  it('只数已学会的招式：1 级时剑侍只有两招近距', () => {
    expect(rangeBandCountsOf('jianshi', 1)).toBe('近距 2 · 中距 0 · 远距 0')
  })

  it('未知职业返回空串', () => {
    expect(rangeBandCountsOf('nope' as never, 80)).toBe('')
  })
})
