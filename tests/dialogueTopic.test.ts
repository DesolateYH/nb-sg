import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  TOPICS, topicsFor, topicReply, canAsk, topicCount, topicById,
} from '../shared/dialogue/dialogueTopic'

describe('NPC 可问话题', () => {
  it('每名 NPC 至少有一个话题，字段齐全', () => {
    for (const n of NPCS) {
      expect(TOPICS[n.id].length).toBeGreaterThan(0)
      for (const t of TOPICS[n.id]) {
        expect(t.id.length).toBeGreaterThan(0)
        expect(t.text.length).toBeGreaterThan(0)
        expect(t.reply.length).toBeGreaterThan(0)
        expect(Number.isInteger(t.minLevel)).toBe(true)
      }
    }
  })

  it('topicsFor 只列等级解锁的话题，按 minLevel 升序', () => {
    const list = topicsFor('huolang', 1)
    expect(list.length).toBeGreaterThan(0)
    for (const t of list) expect(t.minLevel).toBeLessThanOrEqual(1)
    const all = topicsFor('huolang', 100)
    for (let i = 1; i < all.length; i++) {
      expect(all[i].minLevel).toBeGreaterThanOrEqual(all[i - 1].minLevel)
    }
    expect(all.length).toBeGreaterThanOrEqual(list.length)
  })

  it('坏等级退到 1 级，未知 NPC 给空数组', () => {
    for (const bad of [NaN, -1, 1.5, Infinity, 'x', null] as any[]) {
      expect(topicsFor('huolang', bad)).toEqual(topicsFor('huolang', 1))
    }
    expect(topicsFor('nope', 100)).toEqual([])
    expect(topicsFor('toString', 100)).toEqual([])
  })

  it('topicReply 需等级够才给答复，否则空串', () => {
    const high = TOPICS.huolang.find((t) => t.minLevel > 1)!
    expect(topicReply('huolang', high.id, 1)).toBe('')
    expect(topicReply('huolang', high.id, high.minLevel)).toBe(high.reply)
    expect(topicReply('nope', high.id, 100)).toBe('')
  })

  it('canAsk 与 topicReply 口径一致', () => {
    for (const n of NPCS) {
      for (const t of TOPICS[n.id]) {
        for (const lv of [0, t.minLevel - 1, t.minLevel, t.minLevel + 1]) {
          expect(canAsk(n.id, t.id, lv)).toBe(topicReply(n.id, t.id, lv) !== '')
        }
        expect(canAsk(n.id, t.id, t.minLevel)).toBe(true)
      }
    }
  })

  it('topicCount 给出该 NPC 全部话题数', () => {
    for (const n of NPCS) expect(topicCount(n.id)).toBe(TOPICS[n.id].length)
    expect(topicCount('nope')).toBe(0)
  })

  it('topicById 找得到真实话题，未知给 null', () => {
    const t = TOPICS.tiejiang[0]
    expect(topicById('tiejiang', t.id)).toEqual(t)
    expect(topicById('tiejiang', 'nope')).toBeNull()
  })
})
