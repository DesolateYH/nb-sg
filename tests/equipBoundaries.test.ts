import { describe, expect, it } from 'vitest'
import { ZERO_ATTRS } from '../shared/attrs'
import { EQUIPS, EQUIP_PARTS, emptyEquipped, equipBonus, equipOf } from '../shared/equip'
import { ITEMS } from '../shared/items'
import type { ItemId } from '../shared/types'

describe('装备查表与部位边界审计', () => {
  it('查表键与返回资源 id 一致，穿戴后可按相同 id 再查回定义', () => {
    for (const [id, def] of Object.entries(EQUIPS)) {
      expect(def.id, id).toBe(id)
      expect(equipOf(id as ItemId)).toBe(def)
      expect(equipOf(def.id)).toBe(def)
    }
  })

  it('所有非装备物品和对象原型键都不能查成装备', () => {
    const nonEquipIds = Object.values(ITEMS)
      .filter((item) => item.kind !== 'equip')
      .map((item) => item.id)
    for (const id of [...nonEquipIds, ...Object.getOwnPropertyNames(Object.prototype)]) {
      expect(equipOf(id as ItemId), id).toBeNull()
    }
  })

  it('每件装备放入任意错误部位都没有加成', () => {
    for (const def of Object.values(EQUIPS)) {
      for (const part of EQUIP_PARTS) {
        if (part === def.part) continue
        expect(equipBonus({ ...emptyEquipped(), [part]: def.id }), `${def.id} → ${part}`)
          .toEqual(ZERO_ATTRS)
      }
    }
  })

  it('错放装备只失去自身加成，仍保留其他部位的合法加成', () => {
    expect(equipBonus({ weapon: 'bujia', armor: 'xuanshihuxin', accessory: 'huyufu' }))
      .toEqual({ wuli: 0, zhili: 0, tizhi: 24, minjie: 4 })
  })

  it('跨属性装备组合反复计算不累积，也不修改装备栏和零向量', () => {
    const equipped = { weapon: 'canyufuzhang', armor: 'xuanshihuxin', accessory: 'huyufu' } as const
    const before = { ...equipped }
    const first = equipBonus(equipped)
    expect(first).toEqual({ wuli: 0, zhili: 14, tizhi: 24, minjie: 4 })
    first.zhili = -1
    expect(equipBonus(equipped)).toEqual({ wuli: 0, zhili: 14, tizhi: 24, minjie: 4 })
    expect(equipped).toEqual(before)
    expect(equipBonus(emptyEquipped())).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    expect(ZERO_ATTRS).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })

  it('空装备栏整体与非字符串槽位都当没穿 —— 数组的 toString 会让坏 id 查到真装备', () => {
    expect(equipBonus(null as any)).toEqual(ZERO_ATTRS)
    expect(equipBonus(undefined as any)).toEqual(ZERO_ATTRS)
    expect(equipBonus({ ...emptyEquipped(), weapon: ['tiejian'] as any })).toEqual(ZERO_ATTRS)
    expect(equipBonus({ ...emptyEquipped(), weapon: { toString: () => 'tiejian' } as any })).toEqual(ZERO_ATTRS)
    expect(equipOf(['tiejian'] as any)).toBeNull()
    expect(equipOf({ toString: () => 'tiejian' } as any)).toBeNull()
  })
})
