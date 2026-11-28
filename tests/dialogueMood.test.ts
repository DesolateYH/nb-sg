import { describe, it, expect } from 'vitest'
import { NPCS } from '../shared/npc'
import {
  MOODS, moodOf, moodLine, moodScore, isGoodMood, moodColor,
} from '../shared/dialogue/dialogueMood'

const ctx = (talks: number, tick: number) => ({ talks, tick })

describe('对话情绪', () => {
  it('情绪名录非空且每人都能取到一种', () => {
    expect(MOODS.length).toBeGreaterThan(0)
    for (const n of NPCS) {
      const m = moodOf(n.id, ctx(0, 0))!
      expect(m.id.length).toBeGreaterThan(0)
      expect(m.label.length).toBeGreaterThan(0)
      expect(Number.isInteger(m.score)).toBe(true)
      expect(Number.isInteger(m.color)).toBe(true)
    }
  })

  it('交谈越多情绪分越高', () => {
    const low = moodOf('huolang', ctx(0, 0))!
    const high = moodOf('huolang', ctx(20, 0))!
    expect(high.score).toBeGreaterThan(low.score)
  })

  it('情绪按分数分档，整分边界不越界', () => {
    for (const m of MOODS) {
      expect(m.score).toBeGreaterThanOrEqual(-10)
      expect(m.score).toBeLessThanOrEqual(10)
    }
  })

  it('坏输入退化到中立，未知 NPC 给 null', () => {
    for (const bad of [NaN, -1, 1.5, Infinity, 'x', null] as any[]) {
      const m = moodOf('huolang', ctx(bad, bad))!
      expect(m).toEqual(moodOf('huolang', ctx(0, 0)))
    }
    expect(moodOf('nope', ctx(0, 0))).toBeNull()
    expect(moodOf('toString', ctx(0, 0))).toBeNull()
    expect(moodOf(42, ctx(0, 0))).toBeNull()
  })

  it('moodScore / moodColor 与情绪一致，未知给 0', () => {
    expect(moodScore('huolang', ctx(5, 0))).toBe(moodOf('huolang', ctx(5, 0))!.score)
    expect(moodColor('huolang', ctx(5, 0))).toBe(moodOf('huolang', ctx(5, 0))!.color)
    expect(moodScore('nope', ctx(5, 0))).toBe(0)
    expect(moodColor('nope', ctx(5, 0))).toBe(0)
  })

  it('isGoodMood 只认正分情绪', () => {
    expect(isGoodMood('huolang', ctx(20, 0))).toBe(true)
    expect(isGoodMood('huolang', ctx(0, 0))).toBe(false)
    expect(isGoodMood('nope', ctx(20, 0))).toBe(false)
  })

  it('moodLine 含情绪标签', () => {
    const line = moodLine('huolang', ctx(5, 0))
    expect(line).toContain(moodOf('huolang', ctx(5, 0))!.label)
    expect(moodLine('nope', ctx(5, 0))).toBe('')
  })
})
