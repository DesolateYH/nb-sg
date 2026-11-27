import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  PATRONS, patronOf, patronPower, patronLine, isPatronized, patronTargets,
} from '../shared/npc/npcPatron'

const ids = NPC_PROFILES.map((p) => p.id)

describe('NPC 靠山', () => {
  it('靠山都是有效 NPC，无自为靠山', () => {
    expect(Object.keys(PATRONS).length).toBeGreaterThan(0)
    for (const id of ids) {
      if (Object.prototype.hasOwnProperty.call(PATRONS, id)) {
        expect(ids).toContain(PATRONS[id])
        expect(PATRONS[id]).not.toBe(id)
      }
    }
  })

  it('patronOf 返回靠山 id 或空串，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(patronOf(bad)).toBe('')
      expect(patronPower(bad)).toBe(0)
      expect(patronLine(bad)).toBe('')
      expect(isPatronized(bad)).toBe(false)
    }
  })

  it('patronPower 是正整数，patronTargets 列靠山', () => {
    for (const id of Object.keys(PATRONS)) {
      expect(Number.isInteger(patronPower(id))).toBe(true)
      expect(patronPower(id)).toBeGreaterThan(0)
    }
    expect(patronTargets()).toContain(PATRONS[Object.keys(PATRONS)[0]])
  })

  it('isPatronized 只认有靠山者', () => {
    const id = Object.keys(PATRONS)[0]
    expect(isPatronized(id)).toBe(true)
    expect(isPatronized('nope')).toBe(false)
  })

  it('patronLine 含靠山 id', () => {
    const id = Object.keys(PATRONS)[0]
    expect(patronLine(id)).toContain(PATRONS[id])
    expect(patronLine('nope')).toBe('')
  })
})
