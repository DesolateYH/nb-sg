import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  CHOICES, choicesFor, choiceById, choiceOutcome, canChoose, choiceCount,
} from '../shared/dialogue/dialogueChoice'

const ctx = (level: number, rep: number) => ({ level, rep })

describe('对话抉择', () => {
  it('每人都有抉择，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      expect(CHOICES[p.id].length).toBeGreaterThan(0)
      for (const c of CHOICES[p.id]) {
        expect(c.id.length).toBeGreaterThan(0)
        expect(c.text.length).toBeGreaterThan(0)
        expect(c.outcome.length).toBeGreaterThan(0)
      }
    }
  })

  it('choicesFor 按等级与声望过滤，返回副本', () => {
    const low = choicesFor('huolang', ctx(1, 0))
    const high = choicesFor('huolang', ctx(100, 100))
    expect(high.length).toBeGreaterThanOrEqual(low.length)
    high.push({ id: '污染', text: '', outcome: '', minLevel: 0, minRep: 0 })
    expect(choicesFor('huolang', ctx(100, 100)).some((c) => c.id === '污染')).toBe(false)
  })

  it('坏上下文退到 1 级 / 0 声望，未知 NPC 空', () => {
    for (const bad of [NaN, -1, 1.5, Infinity, 'x', null] as any[]) {
      expect(choicesFor('huolang', ctx(bad, bad))).toEqual(choicesFor('huolang', ctx(1, 0)))
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(choicesFor(bad, ctx(100, 100))).toEqual([])
      expect(choiceById(bad, 'x')).toBeNull()
      expect(choiceOutcome(bad, 'x', ctx(100, 100))).toBe('')
      expect(canChoose(bad, 'x', ctx(100, 100))).toBe(false)
      expect(choiceCount(bad)).toBe(0)
    }
  })

  it('choiceById / choiceOutcome 与名录一致', () => {
    for (const p of NPC_PROFILES) {
      const c = CHOICES[p.id][0]
      expect(choiceById(p.id, c.id)).toEqual(c)
      expect(choiceOutcome(p.id, c.id, ctx(c.minLevel, c.minRep))).toBe(c.outcome)
    }
  })

  it('canChoose 与 choicesFor 同口径', () => {
    for (const p of NPC_PROFILES) {
      const c = CHOICES[p.id][0]
      expect(canChoose(p.id, c.id, ctx(c.minLevel, c.minRep))).toBe(true)
      expect(canChoose(p.id, 'nope', ctx(100, 100))).toBe(false)
    }
  })

  it('choiceCount 与名录一致', () => {
    for (const p of NPC_PROFILES) expect(choiceCount(p.id)).toBe(CHOICES[p.id].length)
  })
})
