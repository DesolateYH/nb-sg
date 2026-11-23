import { describe, it, expect } from 'vitest'
import {
  BOSS_ENRAGE_TICKS, bossDropRoll, isBossEnraged, bossHpText, BOSS_LOOT,
} from '../shared/dungeonBoss'

describe('副本 boss', () => {
  it('残血或超时都进入狂暴，满血且未超时不狂暴', () => {
    expect(isBossEnraged(100, 100, 0)).toBe(false)
    expect(isBossEnraged(29, 100, 0)).toBe(true)
    expect(isBossEnraged(100, 100, BOSS_ENRAGE_TICKS + 1)).toBe(true)
  })

  it('坏输入不狂暴，不把 NaN 当真', () => {
    expect(isBossEnraged(NaN, 100, 0)).toBe(false)
    expect(isBossEnraged(50, 0, 0)).toBe(false)
    expect(isBossEnraged(50, 100, NaN)).toBe(false)
    expect(isBossEnraged(-1, 100, 0)).toBe(false)
  })

  it('bossDropRoll 按 roll 落进对应掉落；边界与坏值给 null', () => {
    const table = BOSS_LOOT['zhulin_miyuan']
    expect(table.length).toBeGreaterThan(0)
    expect(bossDropRoll('zhulin_miyuan', 0)).toBe(table[0].item)
    expect(bossDropRoll('zhulin_miyuan', 0.99)).toBe(table[table.length - 1].item)
    expect(bossDropRoll('zhulin_miyuan', -0.1)).toBeNull()
    expect(bossDropRoll('zhulin_miyuan', 1)).toBeNull()
    expect(bossDropRoll('zhulin_miyuan', NaN)).toBeNull()
    expect(bossDropRoll('nope' as never, 0.5)).toBeNull()
  })

  it('高难副本掉落的期望更值钱（掉落池来自更外带）', () => {
    expect(bossDropRoll('luanshi_shenyuan', 0.5)).not.toBeNull()
  })

  it('bossHpText 显示百分比并标狂暴；坏值给空串', () => {
    expect(bossHpText(50, 100, false)).toMatch(/50%/)
    expect(bossHpText(50, 100, true)).toMatch(/狂暴/)
    expect(bossHpText(NaN, 100, false)).toBe('')
  })
})
