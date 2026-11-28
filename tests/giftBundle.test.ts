import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { preferenceScore } from '../shared/relation/giftPreference'
import {
  BUNDLES, bundleOf, bundleScore, bundleLine, isBundle, bundleIds,
} from '../shared/relation/giftBundle'

describe('礼物组合', () => {
  it('每名 NPC 都有组合，物品非空', () => {
    for (const p of NPC_PROFILES) {
      const list = BUNDLES[p.id]
      expect(list.length).toBeGreaterThan(0)
      for (const b of list) {
        expect(b.id.length).toBeGreaterThan(0)
        expect(b.items.length).toBeGreaterThan(0)
        expect(b.items.every((i) => typeof i === 'string' && i.length > 0)).toBe(true)
      }
    }
  })

  it('bundleOf 按 id 取副本，未知给 null', () => {
    for (const p of NPC_PROFILES) {
      const b = BUNDLES[p.id][0]
      const got = bundleOf(p.id, b.id)!
      expect(got).toEqual(b)
      got.items.push('污染')
      expect(bundleOf(p.id, b.id)!.items).not.toContain('污染')
    }
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(bundleOf(bad, 'x')).toBeNull()
      expect(bundleOf('huolang', bad)).toBeNull()
      expect(bundleScore(bad, 'x')).toBe(0)
      expect(bundleLine(bad, 'x')).toBe('')
      expect(isBundle('huolang', bad)).toBe(false)
      expect(bundleIds(bad)).toEqual([])
    }
  })

  it('bundleScore 是组合内各物品对 NPC 偏好分之和', () => {
    for (const p of NPC_PROFILES) {
      for (const b of BUNDLES[p.id]) {
        let sum = 0
        for (const item of b.items) sum += preferenceScore(p.id, item)
        expect(bundleScore(p.id, b.id)).toBe(sum)
      }
    }
    expect(bundleScore('huolang', 'nope')).toBe(0)
  })

  it('isBundle / bundleIds 守门', () => {
    for (const p of NPC_PROFILES) {
      expect(isBundle(p.id, BUNDLES[p.id][0].id)).toBe(true)
      expect(bundleIds(p.id)).toContain(BUNDLES[p.id][0].id)
    }
  })

  it('bundleLine 含组合名与分数', () => {
    const b = BUNDLES.huolang[0]
    const line = bundleLine('huolang', b.id)
    expect(line).toContain(b.id)
    expect(line).toContain(String(bundleScore('huolang', b.id)))
  })
})
