import { describe, expect, it } from 'vitest'
import { nextSavingsTarget, savingsEtaMin } from '../shared/savingsGoal'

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

describe('nextSavingsTarget 下一件要攒的货：货郎卖的东西里最便宜、余额还买不起的那件', () => {
  // 货郎售价：金创药 30、回城符 60，其余装备 100 以上
  it('余额不够买金创药时，目标是金创药，并给出还要的分钟数', () => {
    expect(nextSavingsTarget(0, 120)).toEqual({ itemId: 'jinchuangyao', price: 30, etaMin: 15 })
  })

  it('金创药买得起后，目标顺延到回城符', () => {
    expect(nextSavingsTarget(30, 120)).toEqual({ itemId: 'huichengfu', price: 60, etaMin: 15 })
  })

  it('货郎卖的东西全都买得起时返回 null；每小时进账非法也返回 null', () => {
    expect(nextSavingsTarget(10_000, 120)).toBeNull()
    expect(nextSavingsTarget(0, 0)).toBeNull()
  })
})
