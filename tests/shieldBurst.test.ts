import { describe, expect, it } from 'vitest'
import { shieldBurstDamage, SHIELD_BURST_CAP } from '../shared/shieldBurst'

describe('护盾破裂：盾耗尽时爆发范围伤害（demo 自创）', () => {
  it('爆发伤害 = 被打破的盾量 × 比例，向下取整', () => {
    expect(shieldBurstDamage(30, 0)).toBe(15)
    expect(shieldBurstDamage(29, 0)).toBe(14)
  })

  it('盾没破（仍有剩余）时不爆发', () => {
    expect(shieldBurstDamage(30, 5)).toBe(0)
    expect(shieldBurstDamage(0, 0)).toBe(0)
  })

  it('爆发伤害封顶', () => {
    expect(shieldBurstDamage(1000, 0)).toBe(SHIELD_BURST_CAP)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(shieldBurstDamage(Number.NaN, 0)).toBe(0)
    expect(shieldBurstDamage(30, Number.NaN)).toBe(0)
    expect(shieldBurstDamage(-10, 0)).toBe(0)
    expect(shieldBurstDamage(0, -5)).toBe(0)
  })
})
