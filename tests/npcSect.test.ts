import { describe, it, expect } from 'vitest'
import {
  SECTS, sectOf, membersOf, sectInfluence, sectLine, sectRivals, areRivals,
} from '../shared/npc/npcSect'

describe('门派势力', () => {
  it('每名 NPC 的门派都在门派名录里，名录成员来自身份档案', () => {
    expect(SECTS.length).toBeGreaterThan(0)
    for (const s of SECTS) {
      expect(s.id.length).toBeGreaterThan(0)
      expect(s.members.length).toBeGreaterThan(0)
    }
  })

  it('sectOf 由 NPC 的档案门派反查门派 id', () => {
    expect(SECTS.some((s) => s.id === sectOf('huolang'))).toBe(true)
    expect(sectOf('tiejiang')).not.toBe(sectOf('huolang'))
  })

  it('未知 NPC / 原型链键 / 非字符串 sectOf 给空串', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(sectOf(bad)).toBe('')
      expect(membersOf(bad)).toEqual([])
    }
  })

  it('membersOf 返回该门派下的 NPC id 数组（副本）', () => {
    const s = SECTS[0]
    const m = membersOf(s.id)
    expect(m).toEqual(s.members)
    m.push('污染')
    expect(membersOf(s.id)).not.toContain('污染')
  })

  it('sectInfluence 是影响度整数，未知门派给 0', () => {
    for (const s of SECTS) {
      expect(Number.isInteger(sectInfluence(s.id))).toBe(true)
      expect(sectInfluence(s.id)).toBeGreaterThan(0)
    }
    expect(sectInfluence('nope')).toBe(0)
    expect(sectInfluence('toString')).toBe(0)
  })

  it('sectLine 一行可读，未知门派给空串', () => {
    const line = sectLine(SECTS[0].id)
    expect(line).toContain(SECTS[0].id)
    expect(sectLine('nope')).toBe('')
  })

  it('仇怨关系对称，自敌为假', () => {
    for (const s of SECTS) {
      expect(areRivals(s.id, s.id)).toBe(false)
      for (const r of sectRivals(s.id)) {
        expect(areRivals(s.id, r)).toBe(true)
        expect(areRivals(r, s.id)).toBe(true)
      }
    }
  })

  it('未知门派的仇怨列表为空', () => {
    expect(sectRivals('nope')).toEqual([])
    expect(sectRivals('toString')).toEqual([])
  })
})
