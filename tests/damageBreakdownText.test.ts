import { describe, it, expect } from 'vitest'
import { damageBreakdownText } from '../shared/damageBreakdownText'

describe('damageBreakdownText 战斗复盘的伤害构成一行文案', () => {
  it('没有伤害时写暂无伤害', () => {
    expect(damageBreakdownText([])).toBe('暂无伤害')
  })

  it('两个来源：按占比降序写出', () => {
    expect(damageBreakdownText([
      { name: '甲', damage: 30 },
      { name: '乙', damage: 10 },
      { name: '甲', damage: 20 },
    ])).toBe('甲 83% · 乙 16%')
  })

  it('来源超过三个时只列前三', () => {
    expect(damageBreakdownText([
      { name: '甲', damage: 40 },
      { name: '乙', damage: 30 },
      { name: '丙', damage: 20 },
      { name: '丁', damage: 10 },
    ])).toBe('甲 40% · 乙 30% · 丙 20%')
  })
})
