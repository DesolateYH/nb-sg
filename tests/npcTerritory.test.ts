import { describe, it, expect } from 'vitest'
import { REGIONS } from '../shared/world/regions'
import { SECTS } from '../shared/npc/npcSect'
import {
  TERRITORIES, territoryOf, regionsOfSect, sectAt, territoryLine, territoryRegions,
} from '../shared/worldnpc/npcTerritory'

const regionIds = REGIONS.map((r) => r.id)

describe('NPC 势力范围', () => {
  it('每派都有辖区，地域 id 真实', () => {
    for (const s of SECTS) {
      const list = regionsOfSect(s.id)
      expect(list.length).toBeGreaterThan(0)
      for (const r of list) expect(regionIds).toContain(r)
    }
  })

  it('territoryOf 返回副本，未知给 null', () => {
    const list = territoryOf(SECTS[0].id)!
    expect(list).toEqual(TERRITORIES[SECTS[0].id])
    list.push('nope')
    expect(territoryOf(SECTS[0].id)).not.toContain('nope')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(territoryOf(bad)).toBeNull()
      expect(sectAt(bad)).toBe('')
      expect(territoryLine(bad)).toBe('')
    }
  })

  it('sectAt 按地域反查门派，未知地域给空', () => {
    const r = regionsOfSect(SECTS[0].id)[0]
    expect(sectAt(r)).toBe(SECTS[0].id)
    expect(sectAt('nope')).toBe('')
    expect(sectAt('toString')).toBe('')
  })

  it('territoryRegions 列全部被占地域', () => {
    const regions = territoryRegions()
    expect(regions.length).toBeGreaterThan(0)
    for (const r of regions) expect(regionIds).toContain(r)
  })

  it('territoryLine 含门派与地域', () => {
    const s = SECTS[0].id
    expect(territoryLine(s)).toContain(s)
    expect(territoryLine(s)).toContain(regionsOfSect(s)[0])
  })
})
