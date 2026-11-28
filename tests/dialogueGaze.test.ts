import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  GAZES, gazeOf, gazeLine, gazeIntensity, isEyeContact, gazeRelations,
} from '../shared/dialogueview/dialogueGaze'

describe('对话目光', () => {
  it('每人都有目光表，关系字段齐全', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.keys(GAZES[p.id]).length).toBeGreaterThan(0)
      for (const g of Object.values(GAZES[p.id])) expect(g.text.length).toBeGreaterThan(0)
    }
  })

  it('gazeOf 按关系取，未知给空串', () => {
    expect(gazeOf('huolang', gazeRelations('huolang')[0]).length).toBeGreaterThan(0)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(gazeOf(bad, 'stranger')).toBe('')
      expect(gazeOf('huolang', bad)).toBe('')
      expect(gazeLine(bad, 'stranger')).toBe('')
      expect(gazeIntensity(bad, 'stranger')).toBe(0)
      expect(isEyeContact(bad, 'stranger')).toBe(false)
      expect(gazeRelations(bad)).toEqual([])
    }
  })

  it('gazeRelations 列全部关系', () => {
    const r = gazeRelations('huolang')
    expect(r).toContain('stranger')
    expect(r).toContain('trusted')
  })

  it('gazeIntensity 是整数，陌生的低、信赖的高', () => {
    expect(gazeIntensity('huolang', 'stranger')).toBeLessThan(gazeIntensity('huolang', 'trusted'))
    expect(Number.isInteger(gazeIntensity('huolang', 'stranger'))).toBe(true)
  })

  it('isEyeContact 只认直视', () => {
    expect(isEyeContact('huolang', 'trusted')).toBe(true)
    expect(isEyeContact('huolang', 'stranger')).toBe(false)
    expect(gazeLine('huolang', 'trusted').length).toBeGreaterThan(0)
  })
})
