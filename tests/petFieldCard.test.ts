import { describe, it, expect } from 'vitest'
import { petFieldCard } from '../shared/petFieldCard'
import { petMaxHp } from '../shared/pet'
import type { PetInstance } from '../shared/pet'

function pet(hp: number, nick = '小鲲', id = 'kun'): PetInstance {
  return { ownerId: 'p1', id: id as PetInstance['id'], level: 1, exp: 0, hp, active: true, nick }
}

describe('petFieldCard 宠物出战卡：定位、血量建议与技能进度合成一张卡', () => {
  it('满血的灵鲲：标题含昵称、物种与定位，两行为出战建议与技能进度', () => {
    const max = petMaxHp(pet(0))
    expect(petFieldCard(pet(max))).toEqual({
      title: '小鲲 · 灵鲲 · 守御型',
      lines: ['状态良好，可以出战', '技能 1/2'],
    })
  })

  it('受伤时第一行切换为休整建议', () => {
    const max = petMaxHp(pet(0))
    expect(petFieldCard(pet(Math.floor(max * 0.4)))?.lines[0]).toBe('受伤，建议先休整再出战')
  })

  it('昵称为空时标题只写物种与定位', () => {
    const max = petMaxHp(pet(0))
    expect(petFieldCard(pet(max, ''))?.title).toBe('灵鲲 · 守御型')
  })

  it('未知 id 返回 null', () => {
    expect(petFieldCard(pet(10, '甲', 'nope'))).toBeNull()
  })
})
