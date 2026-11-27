import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  DIALECTS, dialectOf, dialectWord, dialectLine, isDialectWord, dialectGloss,
} from '../shared/npc/npcDialect'

describe('NPC 方言词', () => {
  it('每名 NPC 的籍贯都有方言词条', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.prototype.hasOwnProperty.call(DIALECTS, p.origin)).toBe(true)
      expect(dialectOf(p.id)!.length).toBeGreaterThan(0)
    }
  })

  it('方言按籍贯决定：同籍贯同方言', () => {
    for (const p of NPC_PROFILES) {
      const same = NPC_PROFILES.find((q) => q.origin === p.origin)!
      expect(dialectOf(p.id)).toEqual(dialectOf(same.id))
    }
  })

  it('未知 id / 原型链键 / 非字符串给 null 或空', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(dialectOf(bad)).toBeNull()
      expect(dialectWord(bad)).toBe('')
      expect(dialectLine(bad)).toBe('')
      expect(dialectGloss(bad)).toBe('')
      expect(isDialectWord(bad)).toBe(false)
    }
  })

  it('isDialectWord 只认方言词表里真实存在的词', () => {
    const word = Object.keys(DIALECTS)[0] && Object.values(DIALECTS)[0][0].word
    expect(isDialectWord(word)).toBe(true)
    expect(isDialectWord('普通话')).toBe(false)
  })

  it('dialectGloss 把方言词翻译成白话', () => {
    const word = Object.values(DIALECTS)[0][0].word
    expect(dialectGloss(word).length).toBeGreaterThan(0)
    expect(dialectGloss('普通话')).toBe('')
  })

  it('dialectLine 含方言词，未知给空串', () => {
    const line = dialectLine('huolang')
    expect(line).toContain(dialectWord('huolang'))
    expect(dialectLine('nope')).toBe('')
  })
})
