import { describe, expect, it } from 'vitest'
import { killHealAmount, killStreakRatio } from '../shared/killHeal'

describe('击杀回血：连杀越多续航越强（demo 自创）', () => {
  it('击杀回血按最大生命比例，向下取整且不超过缺失血量', () => {
    expect(killHealAmount(50, 100, 0.1)).toBe(10)
    expect(killHealAmount(95, 100, 0.1)).toBe(5)
    expect(killHealAmount(100, 100, 0.1)).toBe(0)
  })

  it('连杀比例逐杀增长并封顶 20%', () => {
    expect(killStreakRatio(0)).toBeCloseTo(0.05, 10)
    expect(killStreakRatio(1)).toBeCloseTo(0.07, 10)
    expect(killStreakRatio(100)).toBeCloseTo(0.2, 10)
  })

  it('连杀 6 次回血不因浮点误差少算 1 点（1000 血应回 170）', () => {
    expect(killHealAmount(0, 1000, killStreakRatio(6))).toBe(170)
    expect(killHealAmount(0, 1000000, killStreakRatio(6))).toBe(170000)
  })

  it('脏输入不产 NaN / 负回血', () => {
    expect(killHealAmount(Number.NaN, 100, 0.1)).toBe(0)
    expect(killHealAmount(50, 0, 0.1)).toBe(0)
    expect(killHealAmount(50, 100, Number.NaN)).toBe(0)
    expect(killStreakRatio(Number.NaN)).toBeCloseTo(0.05, 10)
  })
})
