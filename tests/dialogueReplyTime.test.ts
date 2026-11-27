import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  REPLY_TIMES, replyDelay, replyText, isSlow, replyLine, replyBand,
} from '../shared/dialogue/dialogueReplyTime'

describe('NPC 回应节奏', () => {
  it('每人都有基础回应秒数，忙时有加成', () => {
    for (const p of NPC_PROFILES) {
      expect(replyDelay(p.id, 0)).toBeGreaterThan(0)
      expect(replyDelay(p.id, 2)).toBeGreaterThan(replyDelay(p.id, 0))
    }
  })

  it('replyBand 按秒数分档', () => {
    expect(['quick', 'normal', 'slow']).toContain(replyBand(0))
    expect(replyBand(0)).toBe(replyBand(0))
  })

  it('坏忙碌等级退到 0，未知 NPC 守门', () => {
    for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
      expect(replyDelay('huolang', bad)).toBe(replyDelay('huolang', 0))
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(replyDelay(bad, 0)).toBe(0)
      expect(replyText(bad, 0)).toBe('')
      expect(isSlow(bad, 0)).toBe(false)
      expect(replyLine(bad, 0)).toBe('')
      expect(replyBand(bad)).toBe('')
    }
  })

  it('isSlow 只认慢档', () => {
    expect(isSlow('huolang', 2)).toBe(true)
    expect(isSlow('huolang', 0)).toBe(false)
  })

  it('replyText / replyLine 非空', () => {
    for (const p of NPC_PROFILES) {
      expect(replyText(p.id, 0).length).toBeGreaterThan(0)
      expect(replyLine(p.id, 0)).toContain(replyText(p.id, 0))
    }
  })
})
