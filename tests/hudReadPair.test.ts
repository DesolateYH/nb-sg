import { describe, it, expect } from 'vitest'
import { hudReadPair } from '../client/ui/hudReadPair'

describe('hudReadPair（「当前 / 上限」读数）', () => {
  it('小数值照实写，中间用 " / " 分隔，与血条数字写法一致', () => {
    expect(hudReadPair(45, 90)).toBe('45 / 90')
    expect(hudReadPair(0, 0)).toBe('0 / 0')
  })

  it('两侧都按 compactCount 缩写', () => {
    expect(hudReadPair(12000, 30000)).toBe('1.2万 / 3万')
    expect(hudReadPair(120000000, 1)).toBe('1.2亿 / 1')
  })

  it('任一侧是坏读数（非有限或负数）整条返回空串', () => {
    expect(hudReadPair(NaN, 90)).toBe('')
    expect(hudReadPair(45, -1)).toBe('')
    expect(hudReadPair(45, Infinity)).toBe('')
  })
})
