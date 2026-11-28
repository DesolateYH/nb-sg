import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  EXTRA, chaptersOf, chapterCount, chapterText, extraLine, chapterAt,
} from '../shared/relation/biographyExtra'

describe('NPC 小传补遗', () => {
  it('每名 NPC 有三章补遗', () => {
    for (const p of NPC_PROFILES) {
      const list = chaptersOf(p.id)
      expect(list.length).toBe(3)
      for (const c of list) expect(c.length).toBeGreaterThan(0)
    }
  })

  it('chapterAt 按序取，越界 / 坏索引给空串', () => {
    for (const p of NPC_PROFILES) {
      expect(chapterAt(p.id, 0)).toBe(EXTRA[p.id][0])
      expect(chapterAt(p.id, -1)).toBe('')
      expect(chapterAt(p.id, 3)).toBe('')
      expect(chapterAt(p.id, 1.5)).toBe('')
      expect(chapterAt(p.id, NaN)).toBe('')
    }
    expect(chapterAt('nope', 0)).toBe('')
    expect(chapterAt('toString', 0)).toBe('')
    expect(chapterAt(42, 0)).toBe('')
  })

  it('chaptersOf 返回副本', () => {
    const list = chaptersOf('huolang')
    list[0] = '污染'
    expect(chaptersOf('huolang')[0]).not.toBe('污染')
  })

  it('chapterCount 恒为 3，未知给 0', () => {
    for (const p of NPC_PROFILES) expect(chapterCount(p.id)).toBe(3)
    expect(chapterCount('nope')).toBe(0)
  })

  it('chapterText / extraLine 非空，未知给空串', () => {
    for (const p of NPC_PROFILES) {
      expect(chapterText(p.id).length).toBeGreaterThan(0)
      expect(extraLine(p.id).length).toBeGreaterThan(0)
    }
    expect(chapterText('nope')).toBe('')
    expect(extraLine('nope')).toBe('')
  })
})
