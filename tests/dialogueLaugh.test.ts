import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  LAUGHS, laughOf, laughLine, laughCount, isChuckle, laughMoods,
} from '../shared/dialogueview/dialogueLaugh'

describe('对话笑声', () => {
  it('每人都有笑声表', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.keys(LAUGHS[p.id]).length).toBeGreaterThan(0)
      for (const v of Object.values(LAUGHS[p.id])) expect(v.length).toBeGreaterThan(0)
    }
  })

  it('laughOf 按心情取，未知给空串', () => {
    const mood = laughMoods('huolang')[0]
    expect(laughOf('huolang', mood)).toBe(LAUGHS.huolang[mood])
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(laughOf(bad, mood)).toBe('')
      expect(laughLine(bad, mood)).toBe('')
      expect(laughCount(bad)).toBe(0)
      expect(isChuckle(bad, mood)).toBe(false)
      expect(laughMoods(bad)).toEqual([])
    }
    expect(laughOf('huolang', 'nope')).toBe('')
  })

  it('laughLine 含笑声', () => {
    const mood = laughMoods('huolang')[0]
    expect(laughLine('huolang', mood)).toContain(laughOf('huolang', mood))
  })

  it('laughCount 与心情数一致', () => {
    for (const p of NPC_PROFILES) expect(laughCount(p.id)).toBe(Object.keys(LAUGHS[p.id]).length)
  })

  it('isChuckle 只认轻笑档', () => {
    expect(laughMoods('huolang')).toContain('amused')
    expect(isChuckle('huolang', 'amused')).toBe(true)
    expect(isChuckle('huolang', 'nope')).toBe(false)
  })
})
