import { describe, it, expect } from 'vitest'
import {
  newPetInstance, petAttackDamage, petDamageTypeOf, petReceiveDamage,
  petMaxHp, PET_SKILLS, type PetInstance,
} from '../shared/pet'

function make(id: unknown = 'juzhong', level = 10): PetInstance {
  const p = newPetInstance('o', id, level)
  if (!p) throw new Error('expected a pet instance')
  return p
}

/** 伤害公式与攻防系数全 demo 自创；伤害数字走既有 damage 事件通道的口径 */
describe('灵兽战斗结算', () => {
  it('按元素决定物理/法术伤害类型', () => {
    expect(petDamageTypeOf('juzhong')).toBe('phys')
    expect(petDamageTypeOf('luanniao')).toBe('phys')
    expect(petDamageTypeOf('kun')).toBe('magic')
    expect(petDamageTypeOf('no-such-pet')).toBe('magic')
  })

  it('伤害随等级与技能倍率提升，随目标防御下降', () => {
    const low = make('juzhong', 1)
    const high = make('juzhong', 10)
    const target = { id: 'm1', def: 10 }
    expect(petAttackDamage(high, target)).toBeGreaterThan(petAttackDamage(low, target))
    expect(petAttackDamage(high, target, PET_SKILLS.zhongming))
      .toBeGreaterThan(petAttackDamage(high, target))
    expect(petAttackDamage(high, { id: 'm1', def: 100 }))
      .toBeLessThan(petAttackDamage(high, target))
  })

  it('伤害至少为 1；坏目标防御与无效宠物不会算出 NaN', () => {
    const p = make('xuangui', 1)
    expect(petAttackDamage(p, { id: 'm1', def: 1e9 })).toBe(1)
    expect(petAttackDamage(p, { id: 'm1', def: Number.NaN })).toBeGreaterThanOrEqual(1)
    expect(petAttackDamage(p, { id: 'm1', def: -1e9 })).toBeGreaterThanOrEqual(1)
    expect(petAttackDamage({ ...p, id: 'bogus' as PetInstance['id'] }, { id: 'm1', def: 0 })).toBe(0)
  })

  it('受击扣血并夹在 [0, 血上限]；非法伤害原样返回', () => {
    const p = make('kun', 5)
    const hurt = petReceiveDamage(p, 30)
    expect(hurt.hp).toBe(p.hp - 30)
    expect(p.hp).toBe(petMaxHp(p))
    const dead = petReceiveDamage(p, 1e9)
    expect(dead.hp).toBe(0)
    expect(petReceiveDamage(dead, -5)).toBe(dead)
    expect(petReceiveDamage(dead, Number.NaN)).toBe(dead)
    expect(petReceiveDamage(p, 1).hp).toBeLessThanOrEqual(petMaxHp(p))
  })
})
