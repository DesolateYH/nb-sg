import { describe, it, expect } from 'vitest'
import {
  EFFECTS, effectOf, effectLine, isUnlockedEffect, effectIds, effectCount,
} from '../shared/social/npcReputationEffect'

describe('声望效果', () => {
  it('效果表非空，门槛与文案齐全', () => {
    expect(EFFECTS.length).toBeGreaterThan(0)
    for (const e of EFFECTS) {
      expect(e.id.length).toBeGreaterThan(0)
      expect(e.minRep).toBeGreaterThan(0)
      expect(e.text.length).toBeGreaterThan(0)
    }
  })

  it('effectOf 按 id 取副本，未知给 null', () => {
    const e = EFFECTS[0]
    const got = effectOf(e.id)!
    expect(got).toEqual(e)
    got.text = '污染'
    expect(effectOf(e.id)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(effectOf(bad)).toBeNull()
      expect(effectLine(bad)).toBe('')
      expect(isUnlockedEffect(bad, 100)).toBe(false)
    }
  })

  it('isUnlockedEffect 需声望够', () => {
    const e = EFFECTS[0]
    expect(isUnlockedEffect(e.id, e.minRep)).toBe(true)
    expect(isUnlockedEffect(e.id, e.minRep - 1)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isUnlockedEffect(e.id, bad)).toBe(false)
    }
  })

  it('effectIds / effectCount 一致', () => {
    expect(effectIds()).toEqual(EFFECTS.map((e) => e.id))
    expect(effectCount()).toBe(EFFECTS.length)
  })

  it('effectLine 含效果文案', () => {
    expect(effectLine(EFFECTS[0].id)).toContain(EFFECTS[0].text)
  })
})
