import { describe, expect, it } from 'vitest'
import { expToNextWith, totalExpTo } from '../shared/expCurve'

describe('expCurve 变异硬化', () => {
  it('温和曲线 1 级的升级经验是 80 + 10 = 90，系数不能被改', () => {
    expect(expToNextWith(1, 'gentle')).toBe(90)
    expect(expToNextWith(2, 'gentle')).toBe(200)
  })

  it('陡峭曲线 1 级的升级经验是 50，系数不能被改', () => {
    expect(expToNextWith(1, 'steep')).toBe(50)
  })

  it('等级小数向下取整：1.5 级按 1 级算（线性 100），不进位成 2 级', () => {
    expect(expToNextWith(1.5, 'linear')).toBe(100)
  })

  it('累计经验的等级小数向下取整：升到 2.5 级即升到 2 级，累计 100 而不是 300', () => {
    expect(totalExpTo(2.5, 'linear')).toBe(100)
  })
})
