import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  INTERJECTIONS, interjectionFor, interjectLine, hasInterjection, interjectMood,
} from '../shared/dialogue/dialogueInterject'

describe('对话插话', () => {
  it('每人都有插话词条', () => {
    for (const p of NPC_PROFILES) {
      expect(INTERJECTIONS[p.id].length).toBeGreaterThan(0)
      for (const e of INTERJECTIONS[p.id]) {
        expect(e.keyword.length).toBeGreaterThan(0)
        expect(e.text.length).toBeGreaterThan(0)
      }
    }
  })

  it('interjectionFor 按关键词命中，未命中给空串', () => {
    const e = INTERJECTIONS.huolang[0]
    expect(interjectionFor('huolang', e.keyword)).toBe(e.text)
    expect(interjectionFor('huolang', '没有这个词')).toBe('')
  })

  it('未知 NPC / 非字符串关键词守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(interjectionFor(bad, '货')).toBe('')
      expect(interjectLine(bad, '货')).toBe('')
      expect(hasInterjection(bad, '货')).toBe(false)
      expect(interjectMood(bad, '货')).toBe(0)
    }
    expect(interjectionFor('huolang', 42)).toBe('')
    expect(interjectionFor('huolang', null)).toBe('')
  })

  it('hasInterjection 与 interjectionFor 一致', () => {
    for (const p of NPC_PROFILES) {
      const kw = INTERJECTIONS[p.id][0].keyword
      expect(hasInterjection(p.id, kw)).toBe(true)
      expect(hasInterjection(p.id, 'nope')).toBe(false)
    }
  })

  it('interjectMood 是 -1/0/+1', () => {
    for (const p of NPC_PROFILES) {
      for (const e of INTERJECTIONS[p.id]) expect([-1, 0, 1]).toContain(interjectMood(p.id, e.keyword))
    }
    expect(interjectMood('huolang', 'nope')).toBe(0)
  })

  it('interjectLine 含插话文本', () => {
    const e = INTERJECTIONS.huolang[0]
    expect(interjectLine('huolang', e.keyword)).toContain(e.text)
  })
})
