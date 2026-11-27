import { describe, it, expect } from 'vitest'
import { SECTS } from '../shared/npc/npcSect'
import { CLASS_IDS, skillsOf } from '../shared/classes'
import {
  SECT_ARTS, artOf, artLine, movesForSect, canTeach, artClassOf,
} from '../shared/npc/npcSectArt'

describe('门派武学', () => {
  it('每派都有传承职业与招牌招式', () => {
    for (const s of SECTS) {
      const a = artOf(s.id)!
      expect(CLASS_IDS).toContain(a.classId)
      expect(a.signature.length).toBeGreaterThan(0)
      expect(artClassOf(s.id)).toBe(a.classId)
    }
  })

  it('movesForSect 从职业招式表现算，按等级解锁', () => {
    for (const s of SECTS) {
      const low = movesForSect(s.id, 1)
      const high = movesForSect(s.id, 100)
      expect(high.length).toBeGreaterThanOrEqual(low.length)
      for (const m of high) expect(typeof m.name).toBe('string')
    }
  })

  it('canTeach 需等级够', () => {
    const s = SECTS[0].id
    expect(canTeach(s, 1)).toBe(false)
    expect(canTeach(s, 100)).toBe(true)
  })

  it('未知门派 / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(artOf(bad)).toBeNull()
      expect(artLine(bad)).toBe('')
      expect(movesForSect(bad, 100)).toEqual([])
      expect(canTeach(bad, 100)).toBe(false)
      expect(artClassOf(bad)).toBe('')
    }
  })

  it('artLine 含门派与招牌招式', () => {
    const s = SECTS[0].id
    expect(artLine(s)).toContain(artOf(s)!.signature)
  })

  it('坏等级退到 1 级', () => {
    const s = SECTS[0].id
    for (const bad of [NaN, -1, 1.5, Infinity, 'x'] as any[]) {
      expect(movesForSect(s, bad)).toEqual(movesForSect(s, 1))
      expect(canTeach(s, bad)).toBe(false)
    }
  })
})
