import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { BREATHS, breathOf, breathLine, breathRate, isCalm, breathIds } from '../shared/behavior/npcBreath'

describe('NPC 呼吸节奏', () => {
  it('每人都有呼吸档', () => {
    for (const p of NPC_PROFILES) {
      const b = breathOf(p.id)!
      expect(b.text.length).toBeGreaterThan(0)
      expect(b.rate).toBeGreaterThan(0)
    }
  })

  it('breathOf 返回副本，未知给 null', () => {
    const b = breathOf('huolang')!
    b.text = '污染'
    expect(breathOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(breathOf(bad)).toBeNull()
      expect(breathLine(bad)).toBe('')
      expect(breathRate(bad)).toBe(0)
      expect(isCalm(bad)).toBe(false)
    }
  })

  it('breathIds 覆盖全部', () => {
    expect(breathIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('breathRate / isCalm 一致', () => {
    for (const p of NPC_PROFILES) expect(breathRate(p.id)).toBe(breathOf(p.id)!.rate)
    const calm = NPC_PROFILES.find((p) => breathRate(p.id) <= 12)!
    expect(isCalm(calm.id)).toBe(true)
    expect(isCalm('nope')).toBe(false)
  })

  it('breathLine 含文字', () => {
    expect(breathLine('huolang')).toContain(breathOf('huolang')!.text)
  })
})
