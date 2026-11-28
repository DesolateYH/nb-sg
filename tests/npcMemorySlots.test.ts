import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SLOTS, slotOf, factAt, recalledFacts, isRecalled, slotCount } from '../shared/social/npcMemorySlots'

describe('对话记忆槽', () => {
  it('每人都有记忆槽', () => {
    for (const p of NPC_PROFILES) {
      const list = slotOf(p.id)
      expect(list.length).toBeGreaterThan(0)
      for (const f of list) {
        expect(f.id.length).toBeGreaterThan(0)
        expect(f.text.length).toBeGreaterThan(0)
        expect(f.minTalks).toBeGreaterThan(0)
      }
    }
  })

  it('slotOf 返回深副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(slotOf(bad)).toEqual([])
      expect(factAt(bad, 0)).toBeNull()
      expect(recalledFacts(bad, 100)).toEqual([])
      expect(isRecalled(bad, 'x', 100)).toBe(false)
      expect(slotCount(bad)).toBe(0)
    }
    const list = slotOf('huolang')
    list[0].text = '污染'
    expect(slotOf('huolang')[0].text).not.toBe('污染')
  })

  it('factAt 按序取，坏索引给 null', () => {
    const f = SLOTS.huolang[0]
    expect(factAt('huolang', 0)).toEqual(f)
    for (const bad of [-1, 2, 1.5, NaN, Infinity] as any[]) {
      expect(factAt('huolang', bad)).toBeNull()
    }
  })

  it('recalledFacts 只列交谈够的记忆', () => {
    expect(recalledFacts('huolang', 0).length).toBeLessThan(recalledFacts('huolang', 100).length)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(recalledFacts('huolang', bad)).toEqual([])
    }
  })

  it('isReached / slotCount', () => {
    const f = SLOTS.huolang[SLOTS.huolang.length - 1]
    expect(isRecalled('huolang', f.id, f.minTalks)).toBe(true)
    expect(isRecalled('huolang', f.id, 0)).toBe(false)
    expect(slotCount('huolang')).toBe(SLOTS.huolang.length)
  })
})
