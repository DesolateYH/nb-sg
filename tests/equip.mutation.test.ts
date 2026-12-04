import { describe, expect, it } from 'vitest'
import { equipBonus } from '../shared/equip'
import { ZERO_ATTRS } from '../shared/attrs'

type Equipped = Parameters<typeof equipBonus>[0]

describe('equip 变异硬化', () => {
  it('装备栏整体为 null 或 undefined 时当没穿，返回零属性，不抛错', () => {
    expect(equipBonus(null as unknown as Equipped)).toEqual(ZERO_ATTRS)
    expect(equipBonus(undefined as unknown as Equipped)).toEqual(ZERO_ATTRS)
  })
})
