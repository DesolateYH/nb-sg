import { describe, expect, it } from 'vitest'
import { savingsEtaMin } from '../shared/savingsGoal'

describe('savingsEtaMin 攒到目标价还要多少分钟', () => {
  it('余额已够，立即可买，返回 0', () => {
    expect(savingsEtaMin(100, 60, 120)).toBe(0)
    expect(savingsEtaMin(60, 60, 120)).toBe(0)
  })

  it('按每小时进账折算分钟数，向上取整（不提前承诺）', () => {
    expect(savingsEtaMin(0, 60, 120)).toBe(30) // 缺 60，每小时 120 → 30 分钟
    expect(savingsEtaMin(0, 60, 70)).toBe(52) // 3600/70 = 51.4，向上取整为 52
  })

  it('每小时进账不是正有限数、余额或目标价不合法，返回 null', () => {
    expect(savingsEtaMin(0, 60, 0)).toBeNull()
    expect(savingsEtaMin(0, 60, -5)).toBeNull()
    expect(savingsEtaMin(0, 60, NaN)).toBeNull()
    expect(savingsEtaMin(0, 60, Infinity)).toBeNull()
    expect(savingsEtaMin(-1, 60, 120)).toBeNull()
    expect(savingsEtaMin(0, 0, 120)).toBeNull()
    expect(savingsEtaMin(0, 2.5, 120)).toBeNull()
  })
})
