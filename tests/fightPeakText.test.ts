import { describe, it, expect } from 'vitest'
import { fightPeakText } from '../shared/fightPeakText'

describe('fightPeakText 战斗复盘的单次伤害一行文案', () => {
  it('没有伤害事件时写 0 次命中', () => {
    expect(fightPeakText([])).toBe('命中 0 次 · 峰值 0 · 均值 0')
  })

  it('有命中时依次写命中次数、峰值与向下取整的均值', () => {
    expect(fightPeakText([{ damage: 10 }, { damage: 30 }, { kills: 1 }])).toBe(
      '命中 2 次 · 峰值 30 · 均值 20',
    )
  })
})
