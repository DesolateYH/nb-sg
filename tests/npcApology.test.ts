import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { APOLOGIES, apologyOf, apologyLine, canForgive, isForgiven, apologyIds } from '../shared/social/npcApology'

describe('NPC 道歉回应', () => {
  it('每人都有道歉回应', () => {
    for (const p of NPC_PROFILES) {
      const a = apologyOf(p.id)!
      expect(a.text.length).toBeGreaterThan(0)
      expect(a.needFavor).toBeGreaterThan(0)
    }
  })

  it('apologyOf 返回副本，未知给 null', () => {
    const a = apologyOf('huolang')!
    a.text = '污染'
    expect(apologyOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(apologyOf(bad)).toBeNull()
      expect(apologyLine(bad)).toBe('')
      expect(canForgive(bad, 100)).toBe(false)
      expect(isForgiven(bad, 100)).toBe(false)
    }
  })

  it('apologyIds 覆盖全部 NPC', () => {
    expect(apologyIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('canForgive / isForgiven 需好感够', () => {
    const a = apologyOf('huolang')!
    expect(canForgive('huolang', a.needFavor)).toBe(true)
    expect(canForgive('huolang', a.needFavor - 1)).toBe(false)
    expect(isForgiven('huolang', a.needFavor)).toBe(true)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(canForgive('huolang', bad)).toBe(false)
    }
  })

  it('apologyLine 含回应文字', () => {
    expect(apologyLine('huolang')).toContain(apologyOf('huolang')!.text)
  })
})
