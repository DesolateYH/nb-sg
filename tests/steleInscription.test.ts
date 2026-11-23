import { describe, it, expect } from 'vitest'
import { inscriptionOf, decodeInscription, allInscriptions } from '../shared/world/steleInscription'

describe('steleInscription — 石碑铭文与解读', () => {
  it('四处地标有残碑铭文，含漫漶字形与解读线索', () => {
    const all = allInscriptions()
    expect(all.length).toBeGreaterThan(0)
    for (const s of all) {
      expect(s.glyphs.length).toBeGreaterThan(0)
      expect(s.decoded.length).toBeGreaterThan(0)
      expect(s.hint.length).toBeGreaterThan(0)
    }
  })

  it('正确线索解出全文，错误线索仍读不出', () => {
    const s = allInscriptions()[0]
    expect(decodeInscription(s.id, s.clue)).toBe(s.decoded)
    expect(decodeInscription(s.id, 'nope')).toContain('漫漶')
    expect(decodeInscription(s.id, '')).toContain('漫漶')
  })

  it('未知 id / 原型键返回 null 或空串', () => {
    expect(inscriptionOf('nope')).toBeNull()
    expect(inscriptionOf('toString')).toBeNull()
    expect(decodeInscription('nope', 'x')).toBe('')
    expect(decodeInscription('toString', 'x')).toBe('')
  })
})
