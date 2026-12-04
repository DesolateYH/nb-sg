import { describe, expect, it } from 'vitest'
import { berserkDamage, berserkMultiplier } from '../shared/berserk'

describe('残血狂暴变异硬化：守卫与溢出（demo 自创）', () => {
  it('负血量（非法）不产生狂暴加成，哪怕比例落在满额区间', () => {
    expect(berserkMultiplier(-10, 100)).toBe(1)
  })

  it('最大血量为无限大时视为脏数据，按无加成处理', () => {
    expect(berserkMultiplier(50, Number.POSITIVE_INFINITY)).toBe(1)
    expect(berserkMultiplier(Number.POSITIVE_INFINITY, 100)).toBe(1)
  })

  it('伤害放大后溢出为 Infinity 时归零，不把 Infinity 当伤害', () => {
    expect(berserkDamage(Number.MAX_VALUE, 20, 100)).toBe(0)
  })
})
