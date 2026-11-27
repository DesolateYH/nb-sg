import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  SMALLTALK, smallTalkOf, smallTalkCount, isSmallTalk, smallTalkLine, smallTalkSeed,
} from '../shared/dialogue/dialogueSmallTalk'

describe('NPC 闲聊', () => {
  it('每名 NPC 都有几句闲聊', () => {
    for (const n of NPCS) {
      expect(SMALLTALK[n.id].length).toBeGreaterThan(0)
      for (const line of SMALLTALK[n.id]) expect(line.length).toBeGreaterThan(0)
    }
  })

  it('smallTalkOf 按 tick 取一句，同 tick 同句，坏 tick 退到 0', () => {
    for (const n of NPCS) {
      expect(smallTalkOf(n.id, 5)).toBe(smallTalkOf(n.id, 5))
      expect(smallTalkOf(n.id, NaN)).toBe(SMALLTALK[n.id][0])
      expect(smallTalkOf(n.id, -1)).toBe(SMALLTALK[n.id][0])
      expect(smallTalkOf(n.id, 1.5)).toBe(SMALLTALK[n.id][0])
      expect(smallTalkOf(n.id, Infinity)).toBe(SMALLTALK[n.id][0])
    }
  })

  it('未知 NPC 给空串', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(smallTalkOf(bad, 0)).toBe('')
      expect(smallTalkCount(bad)).toBe(0)
      expect(smallTalkLine(bad, 0)).toBe('')
      expect(smallTalkSeed(bad)).toBe(0)
    }
  })

  it('smallTalkCount 与名录一致', () => {
    for (const n of NPCS) expect(smallTalkCount(n.id)).toBe(SMALLTALK[n.id].length)
  })

  it('isSmallTalk 只认名录里的句子', () => {
    expect(isSmallTalk('huolang', SMALLTALK.huolang[0])).toBe(true)
    expect(isSmallTalk('huolang', SMALLTALK.tiejiang[0])).toBe(false)
    expect(isSmallTalk('huolang', 42)).toBe(false)
  })

  it('smallTalkSeed 为非负整数，big tick 也能正确取模', () => {
    for (const n of NPCS) {
      const s = smallTalkSeed(n.id)
      expect(Number.isInteger(s)).toBe(true)
      expect(s).toBeGreaterThanOrEqual(0)
      expect(SMALLTALK[n.id]).toContain(smallTalkOf(n.id, 100000000))
    }
  })

  it('smallTalkLine 含姓名与闲聊', () => {
    const line = smallTalkLine('tiejiang', 0)
    expect(line).toContain(NPCS.find((n) => n.id === 'tiejiang')!.name)
  })
})
