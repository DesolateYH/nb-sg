import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  socialSummary, summaryTier, summaryLine, summaryScore, summaryIds,
} from '../shared/social/npcSocialSummary'

const ids = NPC_PROFILES.map((p) => p.id)
const state = {
  talks: { huolang: 10, tiejiang: 2, xuanshangpai: 5 },
  rep: 60,
  gifts: { huolang: 2, tiejiang: 0, xuanshangpai: 1 },
}

describe('NPC 社交总览', () => {
  it('summaryIds 覆盖全部 NPC', () => {
    expect(summaryIds()).toEqual(ids)
  })

  it('socialSummary 给出每人分数', () => {
    for (const id of ids) {
      const s = socialSummary(state, id)!
      expect(s.id).toBe(id)
      expect(Number.isInteger(s.score)).toBe(true)
      expect(s.score).toBeGreaterThanOrEqual(0)
    }
  })

  it('未知 NPC 给 null', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(socialSummary(state, bad)).toBeNull()
      expect(summaryTier(state, bad)).toBe('')
      expect(summaryLine(state, bad)).toBe('')
      expect(summaryScore(state, bad)).toBe(0)
    }
  })

  it('summaryScore 由交谈赠礼声望现算，坏值归零', () => {
    expect(summaryScore(state, 'huolang')).toBeGreaterThan(summaryScore(state, 'tiejiang'))
    expect(summaryScore({ talks: {}, rep: NaN, gifts: {} }, 'huolang')).toBe(0)
    expect(summaryScore(null as any, 'huolang')).toBe(0)
  })

  it('summaryTier / summaryLine 守门', () => {
    expect(summaryTier(state, 'huolang').length).toBeGreaterThan(0)
    expect(summaryLine(state, 'huolang')).toContain('huolang')
  })
})
