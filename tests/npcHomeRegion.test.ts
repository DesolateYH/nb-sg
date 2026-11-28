import { describe, it, expect } from 'vitest'
import { REGIONS } from '../shared/world/regions'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import {
  HOME_REGION, regionOfNpc, npcsFromRegion, regionLine, regionCount, regionIds,
} from '../shared/worldnpc/npcHomeRegion'

describe('NPC 籍贯地域', () => {
  it('每人的籍贯都映射到真实地域 id', () => {
    const ids = REGIONS.map((r) => r.id)
    for (const p of NPC_PROFILES) {
      expect(ids).toContain(regionOfNpc(p.id))
    }
  })

  it('HOME_REGION 覆盖全部 NPC', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.prototype.hasOwnProperty.call(HOME_REGION, p.id)).toBe(true)
    }
  })

  it('npcsFromRegion 按地域反查，未知给空', () => {
    const region = regionOfNpc('huolang')
    expect(npcsFromRegion(region)).toContain('huolang')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(npcsFromRegion(bad)).toEqual([])
      expect(regionOfNpc(bad)).toBe('')
      expect(regionLine(bad)).toBe('')
      expect(regionCount(bad)).toBe(0)
    }
  })

  it('regionIds 列有 NPC 的地域', () => {
    const ids = regionIds()
    expect(ids).toContain(regionOfNpc('huolang'))
  })

  it('regionCount 与反查一致，regionLine 含地域名', () => {
    for (const r of regionIds()) {
      expect(regionCount(r)).toBe(npcsFromRegion(r).length)
      expect(regionLine(r).length).toBeGreaterThan(0)
    }
  })
})
