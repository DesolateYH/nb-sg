import { describe, expect, it } from 'vitest'
import { poiCoverage } from '../shared/world/poiCoverage'
import { POI_RADIUS } from '../shared/world/poiComposition'
import { WAYSTATIONS } from '../shared/waystation'
import { MOB_SPAWNS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'

function nearAnyStation(x: number, y: number): boolean {
  return WAYSTATIONS.some((w) => Math.hypot(w.x - x, w.y - y) <= POI_RADIUS)
}

describe('poiCoverage', () => {
  const c = poiCoverage()

  it('采集点与刷怪点的总数与静态表一致', () => {
    expect(c.gather.total).toBe(GATHER_NODES.length)
    expect(c.spawns.total).toBe(MOB_SPAWNS.length)
  })

  it('covered + uncovered.length 等于 total', () => {
    expect(c.gather.covered + c.gather.uncovered.length).toBe(c.gather.total)
    expect(c.spawns.covered + c.spawns.uncovered.length).toBe(c.spawns.total)
  })

  it('uncovered 列表与暴力枚举（任一驿站半径内算覆盖）一致', () => {
    const wantGather = GATHER_NODES.filter((n) => !nearAnyStation(n.x, n.y)).map((n) => n.id).sort()
    const wantSpawns = MOB_SPAWNS.filter((s) => !nearAnyStation(s.x, s.y)).map((s) => s.id).sort()
    expect([...c.gather.uncovered].sort()).toEqual(wantGather)
    expect([...c.spawns.uncovered].sort()).toEqual(wantSpawns)
  })

  it('text 写明两项覆盖数，不含 NaN', () => {
    expect(c.text).toBe(
      `驿站覆盖：采集点 ${c.gather.covered}/${c.gather.total}，刷怪点 ${c.spawns.covered}/${c.spawns.total}`,
    )
    expect(c.text).not.toMatch(/NaN|undefined/)
  })
})
