import { describe, it, expect } from 'vitest'
import { prosperity, homesteadLevel } from '../shared/homestead/expansion'
import { maxBuildingLevel } from '../shared/homestead/upgrade'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], level: number): PlacedBuilding => ({ id, gx: 0, gy: 0, level })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

describe('繁荣度按建筑等级上限封顶，超上限的等级不凭空涨家园等级', () => {
  it('超过上限的建筑等级只计到上限', () => {
    const cap = maxBuildingLevel('shiliu')
    expect(prosperity(home([b('shiliu', 48)]))).toBe(cap)
    expect(cap).toBeLessThan(48)
  })

  it('超上限的存档不会把家园等级顶到满级', () => {
    expect(homesteadLevel(home([b('shiliu', 48)]))).toBe(1)
  })

  it('合法等级照常计入（守门不改正常值）', () => {
    const cap = maxBuildingLevel('shiliu')
    expect(prosperity(home([b('shiliu', cap)]))).toBe(cap)
  })
})
