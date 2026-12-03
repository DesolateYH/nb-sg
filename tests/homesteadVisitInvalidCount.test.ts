import { describe, it, expect } from 'vitest'
import { visitReward } from '../shared/homestead/visits'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id']): PlacedBuilding => ({ id, gx: 0, gy: 0, level: 1 })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })
const layout = home([b('keshe'), b('shiliu')])

describe('拜访收益遇到非法计数时给零，不能白送最慷慨档', () => {
  it.each([-1, Number.NaN, 2.5])('visitsToday 为 %s 时零收益', (bad) => {
    const r = visitReward(layout, 10, bad, 0)
    expect(r.wuzhu).toBe(0)
    expect(r.exp).toBe(0)
  })

  it.each([-1, Number.NaN, 2.5])('sameHost 为 %s 时零收益', (bad) => {
    const r = visitReward(layout, 10, 0, bad)
    expect(r.wuzhu).toBe(0)
    expect(r.exp).toBe(0)
  })

  it('合法计数照常给收益（守门不改正常值）', () => {
    expect(visitReward(layout, 10, 0, 0).wuzhu).toBeGreaterThan(0)
    expect(visitReward(layout, 10, 1, 0).wuzhu).toBeGreaterThan(0)
  })
})
