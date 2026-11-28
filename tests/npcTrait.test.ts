import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  TRAIT_EFFECTS, effectOf, traitsOf, traitScore, traitLine, hasEffect,
} from '../shared/npc/npcTrait'

describe('NPC 特质效果', () => {
  it('每名 NPC 的每条特质都在效果表里有定义', () => {
    for (const p of NPC_PROFILES) {
      for (const t of p.traits) {
        expect(Object.prototype.hasOwnProperty.call(TRAIT_EFFECTS, t)).toBe(true)
      }
    }
  })

  it('effectOf 返回整数权重与文案，未知特质给 null', () => {
    const key = Object.keys(TRAIT_EFFECTS)[0]
    const e = effectOf(key)!
    expect(Number.isInteger(e.weight)).toBe(true)
    expect(e.text.length).toBeGreaterThan(0)
    expect(effectOf('nope')).toBeNull()
    expect(effectOf('toString')).toBeNull()
    expect(effectOf(42)).toBeNull()
  })

  it('traitsOf 返回档案特质的副本', () => {
    const p = NPC_PROFILES[0]
    const t = traitsOf(p.id)
    expect(t).toEqual(p.traits)
    t.push('污染')
    expect(traitsOf(p.id)).not.toContain('污染')
    expect(traitsOf('nope')).toEqual([])
  })

  it('traitScore 是该 NPC 所有特质权重之和', () => {
    for (const p of NPC_PROFILES) {
      let sum = 0
      for (const t of p.traits) sum += effectOf(t)!.weight
      expect(traitScore(p.id)).toBe(sum)
    }
    expect(traitScore('nope')).toBe(0)
  })

  it('hasEffect 判断 NPC 是否带某特质，未知为假', () => {
    expect(hasEffect(NPC_PROFILES[0].id, NPC_PROFILES[0].traits[0])).toBe(true)
    expect(hasEffect(NPC_PROFILES[0].id, 'nope')).toBe(false)
    expect(hasEffect('nope', NPC_PROFILES[0].traits[0])).toBe(false)
  })

  it('traitLine 列出某 NPC 的特质文案，未知给空串', () => {
    const line = traitLine(NPC_PROFILES[0].id)
    expect(line.length).toBeGreaterThan(0)
    expect(traitLine('nope')).toBe('')
  })
})
