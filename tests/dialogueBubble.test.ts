import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  BUBBLES, bubbleOf, bubbleLine, bubbleColor, bubbleCount, bubbleTicks,
} from '../shared/dialogueview/dialogueBubble'

describe('对话气泡', () => {
  it('每人都有气泡短句', () => {
    for (const p of NPC_PROFILES) {
      expect(BUBBLES[p.id].length).toBeGreaterThan(0)
      for (const b of BUBBLES[p.id]) expect(b.text.length).toBeGreaterThan(0)
    }
  })

  it('bubbleOf 按 tick 轮转，坏 tick 退首句', () => {
    for (const p of NPC_PROFILES) {
      expect(bubbleOf(p.id, 0)).toBe(BUBBLES[p.id][0])
      expect(bubbleOf(p.id, NaN)).toBe(BUBBLES[p.id][0])
      expect(bubbleOf(p.id, -1)).toBe(BUBBLES[p.id][0])
      expect(bubbleOf(p.id, 1.5)).toBe(BUBBLES[p.id][0])
    }
    expect(bubbleOf('nope', 0)).toBe('')
    expect(bubbleOf('toString', 0)).toBe('')
  })

  it('bubbleTicks 是轮转周期，为正整数', () => {
    expect(Number.isInteger(bubbleTicks())).toBe(true)
    expect(bubbleTicks()).toBeGreaterThan(0)
  })

  it('bubbleColor 是整数色号，bubbleCount 与名录一致', () => {
    for (const p of NPC_PROFILES) {
      expect(Number.isInteger(bubbleColor(p.id))).toBe(true)
      expect(bubbleCount(p.id)).toBe(BUBBLES[p.id].length)
    }
    expect(bubbleColor('nope')).toBe(0)
    expect(bubbleCount('nope')).toBe(0)
  })

  it('bubbleLine 含气泡文字', () => {
    expect(bubbleLine('huolang', 0)).toContain(bubbleOf('huolang', 0))
    expect(bubbleLine('nope', 0)).toBe('')
  })
})
