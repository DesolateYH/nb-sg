import { describe, it, expect } from 'vitest'
import { equipBonus, emptyEquipped } from '../shared/equip'
import { ZERO_ATTRS } from '../shared/attrs'

/**
 * 性能：equipBonus 每次调用都展开一份 ZERO_ATTRS（外加属性加法），
 * 而绝大多数玩家在绝大多数 tick 上没穿装备或穿的是空栏。
 * ZERO_ATTRS 已是冻结的共享常量，直接返回它可省掉这次分配。
 */
describe('equipBonus 空装备复用 ZERO_ATTRS', () => {
  it('空装备栏直接返回共享的 ZERO_ATTRS', () => {
    expect(equipBonus(emptyEquipped())).toBe(ZERO_ATTRS)
  })

  it('null/非对象也返回同一个共享常量', () => {
    expect(equipBonus(null as never)).toBe(ZERO_ATTRS)
    expect(equipBonus('x' as never)).toBe(ZERO_ATTRS)
  })

  it('真有装备时仍逐位算出加成', () => {
    expect(equipBonus({ weapon: 'tiejian', armor: null, accessory: null })).toEqual({
      wuli: 4, zhili: 0, tizhi: 0, minjie: 0,
    })
  })
})
