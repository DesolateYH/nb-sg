import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { REFUSALS, refusalOf, refusalLine, isRefused, refusalCount, refusalItems } from '../shared/social/npcGiftRefusal'

describe('赠礼婉拒', () => {
  it('每人都有婉拒表', () => {
    for (const p of NPC_PROFILES) {
      const list = refusalItems(p.id)
      expect(list.length).toBeGreaterThan(0)
      for (const i of list) expect(refusalOf(p.id, i).length).toBeGreaterThan(0)
    }
  })

  it('refusalOf 双向守门', () => {
    const item = refusalItems('huolang')[0]
    expect(refusalOf('huolang', item)).toBe(REFUSALS.huolang[item])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(refusalOf(bad, item)).toBe('')
      expect(refusalOf('huolang', bad)).toBe('')
      expect(refusalLine(bad, item)).toBe('')
      expect(isRefused(bad, item)).toBe(false)
      expect(refusalCount(bad)).toBe(0)
    }
  })

  it('refusalCount 与婉拒数一致', () => {
    for (const p of NPC_PROFILES) expect(refusalCount(p.id)).toBe(refusalItems(p.id).length)
  })

  it('isRefused 只认会婉拒的物品', () => {
    const item = refusalItems('huolang')[0]
    expect(isRefused('huolang', item)).toBe(true)
    expect(isRefused('huolang', 'nope')).toBe(false)
  })

  it('refusalLine 含婉拒文字', () => {
    const item = refusalItems('huolang')[0]
    expect(refusalLine('huolang', item)).toContain(REFUSALS.huolang[item])
  })
})
