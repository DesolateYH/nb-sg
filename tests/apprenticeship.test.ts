import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import {
  MASTER_REQ, canApprentice, masterOf, apprenticeLine, apprenticeBonus,
} from '../shared/jianghu/apprenticeship'

describe('拜师', () => {
  it('每派都有师父与收徒门槛', () => {
    for (const s of SECTS) {
      expect(MASTER_REQ[s.id].level).toBeGreaterThan(0)
      expect(MASTER_REQ[s.id].rep).toBeGreaterThan(0)
      expect(masterOf(s.id).length).toBeGreaterThan(0)
    }
  })

  it('canApprentice 需同时满足等级与声望', () => {
    const s = SECTS[0].id
    const req = MASTER_REQ[s]
    expect(canApprentice(s, req.level, req.rep)).toBe(true)
    expect(canApprentice(s, req.level - 1, req.rep)).toBe(false)
    expect(canApprentice(s, req.level, req.rep - 1)).toBe(false)
  })

  it('坏输入一律不可拜师，未知门派也不可', () => {
    for (const bad of [NaN, -1, 1.5, Infinity, 'x', null] as any[]) {
      expect(canApprentice(SECTS[0].id, bad, bad)).toBe(false)
    }
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(canApprentice(bad, 100, 100)).toBe(false)
      expect(masterOf(bad)).toBe('')
      expect(apprenticeLine(bad, 100, 100)).toBe('')
      expect(apprenticeBonus(bad)).toBe(0)
    }
  })

  it('apprenticeBonus 是本派收徒给的属性加成（整数）', () => {
    for (const s of SECTS) {
      expect(Number.isInteger(apprenticeBonus(s.id))).toBe(true)
      expect(apprenticeBonus(s.id)).toBeGreaterThan(0)
    }
  })

  it('apprenticeLine 给出师父与门槛', () => {
    const s = SECTS[0].id
    const line = apprenticeLine(s, 100, 100)
    expect(line).toContain(masterOf(s))
    expect(line).toContain(String(MASTER_REQ[s].level))
  })
})
