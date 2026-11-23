import { describe, it, expect } from 'vitest'
import { factionOf, factionMotto, FACTIONS, allFactions } from '../shared/world/factionLore'
import { REGIONS } from '../shared/world/regions'

describe('factionLore — 地带归属阵营与格言', () => {
  it('四带都能归属到一个阵营', () => {
    for (const r of REGIONS) {
      const f = factionOf(r.id)
      expect(f).not.toBeNull()
      expect(f!.name.length).toBeGreaterThan(0)
    }
  })

  it('阵营表非空，各阵营有格言与来历', () => {
    expect(FACTIONS.length).toBeGreaterThan(0)
    for (const f of allFactions()) {
      expect(f.motto.length).toBeGreaterThan(0)
      expect(f.origin.length).toBeGreaterThan(0)
      expect(factionMotto(f.id)).toBe(f.motto)
    }
  })

  it('未知 id / 原型键返回 null 或空串', () => {
    expect(factionOf('nope')).toBeNull()
    expect(factionOf('toString')).toBeNull()
    expect(factionOf(1)).toBeNull()
    expect(factionMotto('nope')).toBe('')
    expect(factionMotto('toString')).toBe('')
  })
})
