import { describe, expect, it } from 'vitest'
import { regionRouteLine } from '../client/ui/travelFoot'
import { waystationOf } from '../shared/waystation'
import { regionStationRoute } from '../shared/world/regionStationRoute'
import { REGIONS, regionAt } from '../shared/world/regions'

/** 在世界里找一个落在指定分区内的点（网格扫描，不依赖具体坐标表） */
function pointIn(regionId: string): { x: number; y: number } | null {
  for (let x = 0; x <= 9600; x += 120) {
    for (let y = 0; y <= 9600; y += 120) {
      if (regionAt(x, y)?.id === regionId) return { x, y }
    }
  }
  return null
}

describe('regionRouteLine：驿站页顶部「本带驿站串联」一行', () => {
  it('站在驿站数不少于两座的带里：写清串联顺序的站名与总长', () => {
    const r = REGIONS.find((rg) => (regionStationRoute(rg.id)?.order.length ?? 0) >= 2)
    expect(r).toBeDefined()
    const route = regionStationRoute(r!.id)!
    const p = pointIn(r!.id)!
    const names = route.order.map((id) => waystationOf(id)!.name)
    expect(regionRouteLine(p.x, p.y)).toBe(
      `本带驿站串联：${names.join(' → ')}，共约 ${route.total} px`,
    )
  })

  it('所在带驿站不足两座（含没有驿站的带）时返回空串，不占那一行', () => {
    const r = REGIONS.find((rg) => (regionStationRoute(rg.id)?.order.length ?? 0) < 2)
    expect(r).toBeDefined()
    const p = pointIn(r!.id)
    expect(p).not.toBeNull()
    expect(regionRouteLine(p!.x, p!.y)).toBe('')
  })

  it('非有限坐标与地图外的点返回空串', () => {
    expect(regionRouteLine(NaN, 0)).toBe('')
    expect(regionRouteLine(Infinity, Infinity)).toBe('')
    expect(regionRouteLine(-1e9, -1e9)).toBe('')
  })
})
