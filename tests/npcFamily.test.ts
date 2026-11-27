import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  FAMILY, familyOf, memberCount, familyLine, hasKin, kinNames,
} from '../shared/npc/npcFamily'

describe('NPC 家人', () => {
  it('每人都有家人条目，字段齐全', () => {
    for (const p of NPC_PROFILES) {
      const list = familyOf(p.id)
      expect(list.length).toBeGreaterThan(0)
      for (const m of list) {
        expect(m.name.length).toBeGreaterThan(0)
        expect(m.relation.length).toBeGreaterThan(0)
      }
    }
  })

  it('familyOf 返回副本', () => {
    const list = familyOf('huolang')
    list[0].name = '污染'
    expect(familyOf('huolang')[0].name).not.toBe('污染')
  })

  it('未知 NPC / 原型链键守门', () => {
    for (const bad of ['nope', 'toString', '__proto__', 42, null] as any[]) {
      expect(familyOf(bad)).toEqual([])
      expect(memberCount(bad)).toBe(0)
      expect(familyLine(bad)).toBe('')
      expect(hasKin(bad, '兄')).toBe(false)
      expect(kinNames(bad)).toEqual([])
    }
  })

  it('memberCount 与名录长度一致', () => {
    for (const p of NPC_PROFILES) expect(memberCount(p.id)).toBe(FAMILY[p.id].length)
  })

  it('hasKin 只认真实亲属称谓', () => {
    for (const p of NPC_PROFILES) {
      const rel = familyOf(p.id)[0].relation
      expect(hasKin(p.id, rel)).toBe(true)
    }
    expect(hasKin('huolang', 'nope')).toBe(false)
    expect(hasKin('huolang', 42)).toBe(false)
  })

  it('kinNames 列亲属名，familyLine 含称谓', () => {
    for (const p of NPC_PROFILES) {
      expect(kinNames(p.id)).toContain(familyOf(p.id)[0].name)
      expect(familyLine(p.id)).toContain(familyOf(p.id)[0].relation)
    }
  })
})
