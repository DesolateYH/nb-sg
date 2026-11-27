import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { CHAINS, chainOf, nextGift, chainLine, isComplete, chainIds } from '../shared/social/npcGiftChain'

describe('赠礼链', () => {
  it('每人都有赠礼链', () => {
    for (const p of NPC_PROFILES) {
      const list = CHAINS[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const g of list) expect(g.length).toBeGreaterThan(0)
    }
  })

  it('chainOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(chainOf(bad)).toEqual([])
      expect(nextGift(bad, [])).toBe('')
      expect(chainLine(bad)).toBe('')
      expect(isComplete(bad, [])).toBe(false)
    }
    const list = chainOf('huolang')
    list.push('污染')
    expect(chainOf('huolang')).not.toContain('污染')
  })

  it('nextGift 给下一件没送过的', () => {
    const first = CHAINS.huolang[0]
    expect(nextGift('huolang', [])).toBe(first)
    expect(nextGift('huolang', [first])).toBe(CHAINS.huolang[1])
    expect(nextGift('huolang', CHAINS.huolang)).toBe('')
  })

  it('chainIds 覆盖全部', () => {
    expect(chainIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('isComplete / chainLine 守门', () => {
    expect(isComplete('huolang', CHAINS.huolang)).toBe(true)
    expect(isComplete('huolang', [])).toBe(false)
    expect(chainLine('huolang').length).toBeGreaterThan(0)
  })
})
