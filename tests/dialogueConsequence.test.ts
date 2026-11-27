import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  CONSEQUENCES, consequenceOf, consequenceEffect, consequenceText, applyConsequence,
} from '../shared/dialogue/dialogueConsequence'

describe('对话后果', () => {
  it('每人都有后果条目，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const list = CONSEQUENCES[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const c of list) {
        expect(c.id.length).toBeGreaterThan(0)
        expect(Number.isInteger(c.favor)).toBe(true)
        expect(c.text.length).toBeGreaterThan(0)
      }
    }
  })

  it('consequenceOf 按 id 取副本，未知给 null', () => {
    for (const p of NPC_PROFILES) {
      const c = CONSEQUENCES[p.id][0]
      const got = consequenceOf(p.id, c.id)!
      expect(got).toEqual(c)
      got.text = '污染'
      expect(consequenceOf(p.id, c.id)!.text).not.toBe('污染')
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(consequenceOf(bad, 'x')).toBeNull()
      expect(consequenceOf('huolang', bad)).toBeNull()
      expect(consequenceEffect(bad, 'x', 0)).toBe(0)
      expect(consequenceText(bad, 'x')).toBe('')
    }
  })

  it('consequenceEffect 把好感变化加到当前值上', () => {
    const c = CONSEQUENCES.huolang[0]
    expect(consequenceEffect('huolang', c.id, 10)).toBe(10 + c.favor)
    expect(consequenceEffect('huolang', c.id, NaN)).toBe(c.favor)
    expect(consequenceEffect('huolang', c.id, -100)).toBe(-100 + c.favor)
  })

  it('applyConsequence 返回新状态，不改入参', () => {
    const c = CONSEQUENCES.huolang[0]
    const state = { favor: 5, talks: 3 }
    const next = applyConsequence('huolang', c.id, state)
    expect(next.favor).toBe(5 + c.favor)
    expect(state.favor).toBe(5)
    expect(applyConsequence('nope', c.id, state)).toEqual(state)
  })

  it('consequenceText 与名录一致', () => {
    const c = CONSEQUENCES.huolang[0]
    expect(consequenceText('huolang', c.id)).toBe(c.text)
    expect(consequenceText('huolang', 'nope')).toBe('')
  })
})
