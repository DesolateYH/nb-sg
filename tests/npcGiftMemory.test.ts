import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { GIFT_MEM, memOf, rememberGift, isRemembered, memLine, memIds } from '../shared/social/npcGiftMemory'

describe('赠礼记忆', () => {
  it('每人都有赠礼记忆表', () => {
    for (const p of NPC_PROFILES) {
      const list = memOf(p.id)
      expect(list.length).toBeGreaterThan(0)
      for (const i of list) expect(i.length).toBeGreaterThan(0)
    }
  })

  it('memOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(memOf(bad)).toEqual([])
      expect(rememberGift(bad, 'x')).toBe(false)
      expect(isRemembered(bad, 'x')).toBe(false)
      expect(memLine(bad)).toBe('')
    }
    const list = memOf('huolang')
    list.push('污染')
    expect(memOf('huolang')).not.toContain('污染')
  })

  it('memIds 覆盖全部', () => {
    expect(memIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('rememberGift / isRemembered 只认真实物品', () => {
    const item = memOf('huolang')[0]
    expect(rememberGift('huolang', item)).toBe(true)
    expect(isRemembered('huolang', item)).toBe(true)
    expect(rememberGift('huolang', 'nope')).toBe(false)
    expect(isRemembered('huolang', 42)).toBe(false)
  })

  it('memLine 含物品', () => {
    expect(memLine('huolang')).toContain(memOf('huolang')[0])
  })
})
