import { describe, expect, it } from 'vitest'
import { petNextSkill } from '../shared/petNextSkill'
import { PET_IDS } from '../shared/pet'

describe('petNextSkill 变异硬化：阶段小数向下取整', () => {
  it('小数阶段向下取整：1.5 阶段看的是第 1 阶段的下一阶段（第 2 阶段）', () => {
    const id = PET_IDS.find((i) => petNextSkill(i, 1) !== null)
    if (!id) throw new Error('前提失败：没有第 1 阶段后还能再解锁技能的灵兽')
    expect(petNextSkill(id, 1.5)).toEqual(petNextSkill(id, 1))
  })
})
