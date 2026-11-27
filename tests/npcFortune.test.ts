import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { FORTUNES, fortuneOf, fortuneLine, fortuneScore, isAuspicious, fortuneIds } from '../shared/social/npcFortune'

describe('NPC 命格', () => {
  it('每人都有命格', () => {
    for (const p of NPC_PROFILES) {
      const f = fortuneOf(p.id)!
      expect(f.text.length).toBeGreaterThan(0)
      expect(f.score).toBeGreaterThanOrEqual(0)
    }
  })

  it('fortuneOf 返回副本，未知给 null', () => {
    const f = fortuneOf('huolang')!
    f.text = '污染'
    expect(fortuneOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(fortuneOf(bad)).toBeNull()
      expect(fortuneLine(bad)).toBe('')
      expect(fortuneScore(bad)).toBe(0)
      expect(isAuspicious(bad)).toBe(false)
    }
  })

  it('fortuneIds 覆盖全部', () => {
    expect(fortuneIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('fortuneScore / isAuspicious 一致', () => {
    for (const p of NPC_PROFILES) expect(fortuneScore(p.id)).toBe(fortuneOf(p.id)!.score)
    const lucky = NPC_PROFILES.find((p) => fortuneScore(p.id) >= 7)!
    expect(isAuspicious(lucky.id)).toBe(true)
    expect(isAuspicious('nope')).toBe(false)
  })

  it('fortuneLine 含命格文字', () => {
    expect(fortuneLine('huolang')).toContain(fortuneOf('huolang')!.text)
  })
})
