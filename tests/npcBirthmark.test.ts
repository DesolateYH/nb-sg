import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { BIRTHMARKS, birthmarkOf, birthmarkLine, birthmarkLuck, isLuckyMark, birthmarkIds } from '../shared/npc/npcBirthmark'

describe('NPC 胎记', () => {
  it('每人都有胎记（可空）', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.prototype.hasOwnProperty.call(BIRTHMARKS, p.id)).toBe(true)
      for (const b of BIRTHMARKS[p.id]) expect(b.text.length).toBeGreaterThan(0)
    }
  })

  it('birthmarkOf 返回副本，未知给空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(birthmarkOf(bad)).toEqual([])
      expect(birthmarkLine(bad)).toBe('')
      expect(birthmarkLuck(bad, 'x')).toBe(0)
      expect(isLuckyMark(bad, 'x')).toBe(false)
    }
    const list = birthmarkOf('huolang')
    expect(Array.isArray(list)).toBe(true)
  })

  it('birthmarkIds 覆盖全部', () => {
    expect(birthmarkIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('birthmarkLuck 按 id 取', () => {
    const list = BIRTHMARKS.tiejiang
    if (list.length) expect(birthmarkLuck('tiejiang', list[0].id)).toBe(list[0].luck)
    expect(birthmarkLuck('nope', 'x')).toBe(0)
    expect(birthmarkLuck('tiejiang', 42)).toBe(0)
  })

  it('isLuckyMark / birthmarkLine 守门', () => {
    const list = BIRTHMARKS.tiejiang
    if (list.length && list[0].luck > 0) {
      expect(isLuckyMark('tiejiang', list[0].id)).toBe(true)
      expect(birthmarkLine('tiejiang')).toContain(list[0].text)
    }
    expect(isLuckyMark('nope', 'x')).toBe(false)
  })
})
