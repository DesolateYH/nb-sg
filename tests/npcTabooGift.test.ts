import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { TABOOS, tabooOf, tabooLine, isTabooGift, tabooCount, tabooIds } from '../shared/social/npcTabooGift'

describe('禁忌礼物', () => {
  it('每人都有禁忌礼物', () => {
    for (const p of NPC_PROFILES) {
      const list = tabooOf(p.id)
      expect(list.length).toBeGreaterThan(0)
      for (const i of list) expect(i.length).toBeGreaterThan(0)
    }
  })

  it('tabooOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(tabooOf(bad)).toEqual([])
      expect(tabooLine(bad)).toBe('')
      expect(isTabooGift(bad, 'x')).toBe(false)
      expect(tabooCount(bad)).toBe(0)
    }
    const list = tabooOf('huolang')
    list.push('污染')
    expect(tabooOf('huolang')).not.toContain('污染')
  })

  it('tabooIds 覆盖全部', () => {
    expect(tabooIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('tabooCount 与名录一致', () => {
    for (const p of NPC_PROFILES) expect(tabooCount(p.id)).toBe(TABOOS[p.id].length)
  })

  it('isTabooGift / tabooLine 守门', () => {
    const item = tabooOf('huolang')[0]
    expect(isTabooGift('huolang', item)).toBe(true)
    expect(isTabooGift('huolang', 'nope')).toBe(false)
    expect(isTabooGift('huolang', 42)).toBe(false)
    expect(tabooLine('huolang')).toContain(item)
  })
})
