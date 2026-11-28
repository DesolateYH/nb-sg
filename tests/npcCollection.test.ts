import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  COLLECTIONS, collectionOf, collectionCount, collectionLine, isCollected, collectionItems,
} from '../shared/npc/npcCollection'

describe('NPC 收藏', () => {
  it('每人都有收藏条目', () => {
    for (const p of NPC_PROFILES) {
      const list = collectionOf(p.id)
      expect(list.length).toBeGreaterThan(0)
      for (const c of list) {
        expect(c.itemId.length).toBeGreaterThan(0)
        expect(c.note.length).toBeGreaterThan(0)
      }
    }
  })

  it('collectionOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(collectionOf(bad)).toEqual([])
      expect(collectionCount(bad)).toBe(0)
      expect(collectionLine(bad)).toBe('')
      expect(isCollected(bad, 'x')).toBe(false)
      expect(collectionItems(bad)).toEqual([])
    }
    const list = collectionOf('huolang')
    list[0].note = '污染'
    expect(collectionOf('huolang')[0].note).not.toBe('污染')
  })

  it('collectionCount / collectionItems 一致', () => {
    for (const p of NPC_PROFILES) {
      expect(collectionCount(p.id)).toBe(COLLECTIONS[p.id].length)
      expect(collectionItems(p.id)).toContain(COLLECTIONS[p.id][0].itemId)
    }
  })

  it('isCollected 只认真实藏品', () => {
    for (const p of NPC_PROFILES) expect(isCollected(p.id, collectionItems(p.id)[0])).toBe(true)
    expect(isCollected('huolang', 'nope')).toBe(false)
    expect(isCollected('huolang', 42)).toBe(false)
  })

  it('collectionLine 含藏品说明', () => {
    expect(collectionLine('huolang')).toContain(COLLECTIONS.huolang[0].note)
  })
})
