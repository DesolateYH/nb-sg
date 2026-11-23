import { describe, expect, it } from 'vitest'
import { setBonusOf, totalEquipBonus, EQUIP_SETS } from '../shared/equipEffect'
import { emptyEquipped, type Equipped } from '../shared/equip'

const wear = (w: Equipped['weapon'], a: Equipped['armor'], c: Equipped['accessory']): Equipped =>
  ({ weapon: w, armor: a, accessory: c })

describe('装备套装：同套两件/三件额外加成', () => {
  it('没穿齐不给套装加成', () => {
    expect(setBonusOf(emptyEquipped())).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    expect(setBonusOf(wear('jingtiedao', 'bujia', null))).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })

  it('精铁两件套（武器+甲）给武力加成', () => {
    expect(setBonusOf(wear('jingtiedao', 'pijia', null))).toEqual({ wuli: 5, zhili: 0, tizhi: 0, minjie: 0 })
  })

  it('打造三件套（重剑+护心镜+玉佩）触发三件加成', () => {
    const s = setBonusOf(wear('chitiezhongjian', 'xuanshihuxin', 'yupei'))
    expect(s.wuli).toBe(12)
    expect(s.tizhi).toBe(3)
    expect(EQUIP_SETS.length).toBeGreaterThanOrEqual(2)
  })

  it('总加成 = 单件加成 + 套装加成，漏传时等于单件加成', () => {
    const e = wear('jingtiedao', 'pijia', null)
    expect(totalEquipBonus(e)).toEqual({ wuli: 14, zhili: 0, tizhi: 14, minjie: 0 })
    expect(totalEquipBonus(null as unknown as Equipped)).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })
})
