import { describe, expect, it } from 'vitest'
import { findMoveByName } from '../shared/moveTags'
import { dotRatePerSecOf } from '../shared/dotRate'

describe('dotRate 持续伤害每秒速率', () => {
  it('饮血剑舞挂追魂：每 3 秒 20 点，每秒约 6.67 点', () => {
    expect(dotRatePerSecOf(findMoveByName('jianshi', '饮血剑舞')!)).toBe(6.67)
  })

  it('只累计持续伤害的 applies，缚足等非伤害状态不计入', () => {
    expect(dotRatePerSecOf(findMoveByName('youxia', '炙火长箭')!)).toBe(3.33)
    expect(dotRatePerSecOf(findMoveByName('jianshi', '剑刃噬心')!)).toBe(0)
  })
})
