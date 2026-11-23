import { describe, expect, it } from 'vitest'
import { berserkMultiplier, berserkDamage, BERSERK_CAP } from '../shared/berserk'

describe('残血狂暴：自身血越低输出越高（demo 自创）', () => {
  it('血量>60%无加成，≤20%满额1.25倍', () => {
    expect(berserkMultiplier(100, 100)).toBe(1)
    expect(berserkMultiplier(70, 100)).toBe(1)
    expect(berserkMultiplier(20, 100)).toBe(BERSERK_CAP)
    expect(berserkMultiplier(0, 100)).toBe(BERSERK_CAP)
  })

  it('20%~60%之间线性过渡', () => {
    const m = berserkMultiplier(40, 100)
    expect(m).toBeGreaterThan(1)
    expect(m).toBeLessThan(BERSERK_CAP)
  })

  it('伤害按倍率四舍五入', () => {
    expect(berserkDamage(100, 100, 100)).toBe(100)
    expect(berserkDamage(100, 20, 100)).toBe(125)
  })

  it('脏输入不产 NaN / 负伤害', () => {
    expect(berserkMultiplier(Number.NaN, 100)).toBe(1)
    expect(berserkMultiplier(50, 0)).toBe(1)
    expect(berserkDamage(Number.NaN, 20, 100)).toBe(0)
  })
})
