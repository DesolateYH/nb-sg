import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { RETURNS, returnOf, returnLine, isReturned, returnIds } from '../shared/social/npcGiftReturn'

describe('NPC 回礼', () => {
  it('每人都有回礼条目', () => {
    for (const p of NPC_PROFILES) {
      const r = returnOf(p.id)!
      expect(r.item.length).toBeGreaterThan(0)
      expect(r.text.length).toBeGreaterThan(0)
      expect(r.minFavor).toBeGreaterThan(0)
    }
  })

  it('returnOf 返回副本，未知给 null', () => {
    const r = returnOf('huolang')!
    r.item = '污染'
    expect(returnOf('huolang')!.item).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(returnOf(bad)).toBeNull()
      expect(returnLine(bad)).toBe('')
      expect(isReturned(bad, 100)).toBe(false)
    }
  })

  it('returnIds 覆盖全部', () => {
    expect(returnIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('isReturned 需好感够', () => {
    const r = returnOf('huolang')!
    expect(isReturned('huolang', r.minFavor)).toBe(true)
    expect(isReturned('huolang', r.minFavor - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isReturned('huolang', bad)).toBe(false)
    }
  })

  it('returnLine 含回礼物品', () => {
    expect(returnLine('huolang')).toContain(returnOf('huolang')!.item)
  })
})
