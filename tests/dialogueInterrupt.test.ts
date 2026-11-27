import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  INTERRUPT_REACTIONS, interruptAt, interruptLine, interruptMood, interruptCost,
} from '../shared/dialogue/dialogueInterrupt'

describe('对话打断', () => {
  it('每人都有三段打断反应', () => {
    for (const p of NPC_PROFILES) {
      const list = INTERRUPT_REACTIONS[p.id]
      expect(list.length).toBe(3)
      for (const r of list) expect(r.text.length).toBeGreaterThan(0)
    }
  })

  it('interruptAt 按话说到几分落段，坏进度退首段', () => {
    for (const p of NPC_PROFILES) {
      expect(interruptAt(p.id, 0)).toBe(INTERRUPT_REACTIONS[p.id][0].text)
      expect(interruptAt(p.id, 0.9)).toBe(INTERRUPT_REACTIONS[p.id][2].text)
      for (const bad of [NaN, -1, Infinity, 1.5, 'x', null] as any[]) {
        expect(interruptAt(p.id, bad)).toBe(INTERRUPT_REACTIONS[p.id][0].text)
      }
    }
  })

  it('未知 NPC / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(interruptAt(bad, 0)).toBe('')
      expect(interruptLine(bad, 0)).toBe('')
      expect(interruptMood(bad, 0)).toBe(0)
      expect(interruptCost(bad, 0)).toBe(0)
    }
  })

  it('interruptMood 是 -1/0/+1', () => {
    for (const p of NPC_PROFILES) {
      for (const r of INTERRUPT_REACTIONS[p.id]) expect([-1, 0, 1]).toContain(r.mood)
    }
  })

  it('interruptCost 非负整数，interruptLine 含反应', () => {
    for (const p of NPC_PROFILES) {
      expect(Number.isInteger(interruptCost(p.id, 0))).toBe(true)
      expect(interruptCost(p.id, 0)).toBeGreaterThanOrEqual(0)
      expect(interruptLine(p.id, 0)).toContain(interruptAt(p.id, 0))
    }
  })
})
