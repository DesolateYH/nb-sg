import { describe, expect, it } from 'vitest'
import { cdFractionOf, cdReadyLabel } from '../shared/skillReadiness'

describe('skillReadiness 冷却读数', () => {
  it('剩余不足一秒以上的显示秒数，归零或非法值显示就绪', () => {
    expect(cdReadyLabel(3.04)).toBe('还剩 3.0 秒')
    expect(cdReadyLabel(0)).toBe('就绪')
    expect(cdReadyLabel(-2)).toBe('就绪')
    expect(cdReadyLabel(NaN)).toBe('就绪')
  })

  it('已恢复比例 = 1 − 剩余 ÷ 冷却，夹在 0 到 1 之间', () => {
    expect(cdFractionOf(3, 6)).toBe(0.5)
    expect(cdFractionOf(0, 6)).toBe(1)
    expect(cdFractionOf(9, 6)).toBe(0)
    expect(cdFractionOf(1, 0)).toBe(1)
    expect(cdFractionOf(NaN, 6)).toBe(1)
  })
})
