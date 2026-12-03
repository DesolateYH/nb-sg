import { describe, expect, it } from 'vitest'
import { findMoveByName } from '../shared/moveTags'
import { consumeBonusOf } from '../shared/consumeBonus'

describe('consumeBonus 消耗层数的追加伤害', () => {
  const chase = findMoveByName('youxia', '追风逐电')!

  it('追风逐电每消耗一层追加 5 点，层数按目标状态上限封顶', () => {
    expect(consumeBonusOf(chase, 3)).toBe(15)
    expect(consumeBonusOf(chase, 10)).toBe(50)
    expect(consumeBonusOf(chase, 12)).toBe(50)
  })

  it('层数为负或非法时按 0 层算；没有消耗效果的招式恒为 0', () => {
    expect(consumeBonusOf(chase, -1)).toBe(0)
    expect(consumeBonusOf(chase, NaN)).toBe(0)
    expect(consumeBonusOf(findMoveByName('jianshi', '饮血剑舞')!, 5)).toBe(0)
  })
})
