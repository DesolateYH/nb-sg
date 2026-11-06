import { describe, expect, it } from 'vitest'
import {
  ATTRS_BASE, ATTRS_GROWTH, ZERO_ATTRS, attackCdOf, attrsOf, maxHpOf, powerOf, sumAttrs,
  type Attrs,
} from '../shared/attrs'
import { CLASS_IDS, attackCdFor, maxHpFor, powerFor } from '../shared/classes'
import { equipBonus, type Equipped } from '../shared/equip'
import type { ClassId } from '../shared/types'

/** 12 级，打造兵器 + 玄石护心镜 + 虎玉符；黄金值独立于派生函数。 */
const CRAFTED: Record<ClassId, { weapon: Equipped['weapon']; hp: number; phys: number; magic: number; cd: number }> = {
  jianshi: { weapon: 'chitiezhongjian', hp: 460, phys: 59, magic: 0, cd: 0.15 },
  haojie: { weapon: 'chitiezhongjian', hp: 500, phys: 62, magic: 0, cd: 0.4 },
  yinyangshi: { weapon: 'canyufuzhang', hp: 430, phys: 0, magic: 57, cd: 0.3 },
  xianshushi: { weapon: 'canyufuzhang', hp: 440, phys: 0, magic: 55, cd: 0.3 },
  huanling: { weapon: 'canyufuzhang', hp: 450, phys: 0, magic: 56, cd: 0.2 },
  youxia: { weapon: 'chitiezhongjian', hp: 435, phys: 60, magic: 0, cd: 0.35 },
}

describe('装备派生属性的面板与结算一致性审计', () => {
  it('六职业完整装备的血量、两种伤害与攻速都对上独立黄金值', () => {
    for (const cls of CLASS_IDS) {
      const expected = CRAFTED[cls]
      const bonus = equipBonus({
        weapon: expected.weapon, armor: 'xuanshihuxin', accessory: 'huyufu',
      })
      // 人物面板走四属性合并，换装/战斗/预测走三个便捷入口。
      const panel = sumAttrs(attrsOf(cls, 12), bonus)
      expect(maxHpOf(panel), cls).toBe(expected.hp)
      expect(powerOf(panel, 'phys'), cls).toBe(expected.phys)
      expect(powerOf(panel, 'magic'), cls).toBe(expected.magic)
      expect(attackCdOf(panel), cls).toBe(expected.cd)
      expect(maxHpFor(cls, 12, bonus), cls).toBe(expected.hp)
      expect(powerFor(cls, 12, 'phys', bonus), cls).toBe(expected.phys)
      expect(powerFor(cls, 12, 'magic', bonus), cls).toBe(expected.magic)
      expect(attackCdFor(cls, 12, bonus), cls).toBe(expected.cd)
    }
  })

  it('伤害按招式类型取属性，异向兵器不会加到职业主属性上', () => {
    const staff = equipBonus({ weapon: 'canyufuzhang', armor: null, accessory: null })
    expect(powerFor('jianshi', 12, 'phys', staff)).toBe(45)
    expect(powerFor('jianshi', 12, 'magic', staff)).toBe(14)
    const sword = equipBonus({ weapon: 'chitiezhongjian', armor: null, accessory: null })
    expect(powerFor('xianshushi', 12, 'phys', sword)).toBe(14)
    expect(powerFor('xianshushi', 12, 'magic', sword)).toBe(41)
  })

  it('省略装备加成与显式零加成保留同一套裸装数值', () => {
    const expected = { hp: 340, phys: 45, magic: 0, cd: 0.35 }
    for (const bonus of [undefined, ZERO_ATTRS]) {
      expect(maxHpFor('jianshi', 12, bonus)).toBe(expected.hp)
      expect(powerFor('jianshi', 12, 'phys', bonus)).toBe(expected.phys)
      expect(powerFor('jianshi', 12, 'magic', bonus)).toBe(expected.magic)
      expect(attackCdFor('jianshi', 12, bonus)).toBe(expected.cd)
    }
  })

  it('合并与派生计算不修改等级属性、装备加成和职业模板', () => {
    const templates = structuredClone({ base: ATTRS_BASE, growth: ATTRS_GROWTH })
    const base = Object.freeze(attrsOf('jianshi', 12))
    const bonus: Attrs = Object.freeze(equipBonus({
      weapon: 'chitiezhongjian', armor: 'xuanshihuxin', accessory: 'huyufu',
    }))
    const beforeBonus = { ...bonus }
    const total = sumAttrs(base, bonus)
    expect(total).not.toBe(base)
    expect(total).not.toBe(bonus)
    total.wuli = -1
    expect(attrsOf('jianshi', 12)).toEqual(base)
    expect(powerFor('jianshi', 12, 'phys', bonus)).toBe(59)
    expect(maxHpFor('jianshi', 12, bonus)).toBe(460)
    expect(attackCdFor('jianshi', 12, bonus)).toBe(0.15)
    expect(bonus).toEqual(beforeBonus)
    expect({ base: ATTRS_BASE, growth: ATTRS_GROWTH }).toEqual(templates)
  })
})
