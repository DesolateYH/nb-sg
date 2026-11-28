import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { SILHOUETTES, silhouetteOf, silhouetteLine, widthOf, isBroad, silhouetteIds } from '../shared/npc/npcSilhouette'

describe('NPC 剪影', () => {
  it('每人都有剪影', () => {
    for (const p of NPC_PROFILES) {
      const s = silhouetteOf(p.id)!
      expect(s.text.length).toBeGreaterThan(0)
      expect(s.width).toBeGreaterThan(0)
    }
  })

  it('silhouetteOf 返回副本，未知给 null', () => {
    const s = silhouetteOf('huolang')!
    s.text = '污染'
    expect(silhouetteOf('huolang')!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(silhouetteOf(bad)).toBeNull()
      expect(silhouetteLine(bad)).toBe('')
      expect(widthOf(bad)).toBe(0)
      expect(isBroad(bad)).toBe(false)
    }
  })

  it('silhouetteIds 覆盖全部', () => {
    expect(silhouetteIds()).toEqual(NPC_PROFILES.map((p) => p.id))
  })

  it('widthOf / isBroad 一致', () => {
    for (const p of NPC_PROFILES) expect(widthOf(p.id)).toBe(silhouetteOf(p.id)!.width)
    const broad = NPC_PROFILES.find((p) => widthOf(p.id) >= 8)!
    expect(isBroad(broad.id)).toBe(true)
    expect(isBroad('nope')).toBe(false)
  })

  it('silhouetteLine 含剪影文字', () => {
    expect(silhouetteLine('huolang')).toContain(silhouetteOf('huolang')!.text)
  })
})
