import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  FOLLOWUPS, followupFor, followupLine, hasFollowup, followupCount, followupTopics,
} from '../shared/dialogue/dialogueQuestion'

describe('对话追问', () => {
  it('每人都有追问词条', () => {
    for (const p of NPC_PROFILES) {
      const list = FOLLOWUPS[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const f of list) {
        expect(f.topic.length).toBeGreaterThan(0)
        expect(f.text.length).toBeGreaterThan(0)
      }
    }
  })

  it('followupFor 按话题取追问，未知给空串', () => {
    const f = FOLLOWUPS.huolang[0]
    expect(followupFor('huolang', f.topic)).toBe(f.text)
    expect(followupFor('huolang', 'nope')).toBe('')
  })

  it('未知 NPC / 非字符串话题守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(followupFor(bad, '货')).toBe('')
      expect(followupLine(bad, '货')).toBe('')
      expect(hasFollowup(bad, '货')).toBe(false)
      expect(followupCount(bad)).toBe(0)
      expect(followupTopics(bad)).toEqual([])
    }
    expect(followupFor('huolang', 42)).toBe('')
    expect(followupFor('huolang', null)).toBe('')
  })

  it('followupTopics 列出可追问话题', () => {
    for (const p of NPC_PROFILES) {
      expect(followupTopics(p.id)).toContain(FOLLOWUPS[p.id][0].topic)
    }
  })

  it('followupCount 与名录一致，followupLine 含文本', () => {
    for (const p of NPC_PROFILES) {
      expect(followupCount(p.id)).toBe(FOLLOWUPS[p.id].length)
      expect(followupLine(p.id, FOLLOWUPS[p.id][0].topic)).toContain(FOLLOWUPS[p.id][0].text)
    }
  })

  it('hasFollowup 与 followupFor 一致', () => {
    const f = FOLLOWUPS.huolang[0]
    expect(hasFollowup('huolang', f.topic)).toBe(true)
    expect(hasFollowup('huolang', 'nope')).toBe(false)
  })
})
