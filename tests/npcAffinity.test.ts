import { describe, it, expect } from 'vitest'
import { affinityTier, affinityLine, affinityProgress, AFFINITY_TIERS } from '../shared/world/npcAffinity'

describe('npcAffinity — NPC 好感三档', () => {
  it('三档门槛：0-2 陌生 / 3-9 熟识 / 10+ 信赖', () => {
    expect(AFFINITY_TIERS.map((t) => t.id)).toEqual(['stranger', 'known', 'trusted'])
    expect(affinityTier(0)).toBe('stranger')
    expect(affinityTier(2)).toBe('stranger')
    expect(affinityTier(3)).toBe('known')
    expect(affinityTier(9)).toBe('known')
    expect(affinityTier(10)).toBe('trusted')
  })

  it('三名 NPC 在每档都有台词且互不相同', () => {
    for (const id of ['huolang', 'xuanshangpai', 'tiejiang']) {
      const lines = [0, 3, 10].map((n) => affinityLine(id, n))
      expect(lines.every((l) => l.length > 0)).toBe(true)
      expect(new Set(lines).size).toBe(3)
    }
  })

  it('进度给出下一档还差几次，满档返回 null', () => {
    expect(affinityProgress(0)).toEqual({ next: 'known', remain: 3 })
    expect(affinityProgress(5)).toEqual({ next: 'trusted', remain: 5 })
    expect(affinityProgress(10)).toBeNull()
  })

  it('坏输入：NaN/负数/小数按 0，未知 NPC 台词为空', () => {
    expect(affinityTier(NaN)).toBe('stranger')
    expect(affinityTier(-5)).toBe('stranger')
    expect(affinityTier(1.9)).toBe('stranger')
    expect(affinityLine('nope', 5)).toBe('')
    expect(affinityLine('toString', 5)).toBe('')
    expect(affinityProgress(-1)).toEqual({ next: 'known', remain: 3 })
  })
})
