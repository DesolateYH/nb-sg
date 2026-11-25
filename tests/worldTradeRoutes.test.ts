/**
 * 商队贸易路网（shared/world/tradeRoutes.ts）的行为测试。
 *
 * 纯数据派生：陆路从既有驿站图取，海路从既有渡轮航线取；关税、耗时与
 * 匪患全是确定性公式。不进协议、不进存档。
 */
import { describe, it, expect } from 'vitest'
import {
  LAND_ROUTES, SEA_ROUTES, TRADE_ROUTES,
  routeOf, routesFrom, routesBetween,
} from '../shared/world/tradeRoutes'
import { travelEdges } from '../shared/travel'
import { FERRY_ROUTES } from '../shared/world/coastline'
import { WAYSTATIONS } from '../shared/waystation'
import type { TradeRoute } from '../shared/world/tradeRoutes'

describe('tradeRoutes —— 陆海路线核心', () => {
  it('陆路条数与既有驿站最小生成树一致，端点都是真驿站', () => {
    expect(LAND_ROUTES).toHaveLength(travelEdges().length)
    expect(LAND_ROUTES.length).toBeGreaterThan(0)
    const ids = new Set(WAYSTATIONS.map((s) => s.id))
    for (const r of LAND_ROUTES) {
      expect(r.mode).toBe('land')
      expect(ids.has(r.from as never)).toBe(true)
      expect(ids.has(r.to as never)).toBe(true)
      expect(r.distance).toBeGreaterThan(0)
      expect(r.minutes).toBeGreaterThan(0)
      expect(r.tariff).toBeGreaterThan(0)
      expect(r.banditRisk).toBeGreaterThanOrEqual(0)
      expect(r.banditRisk).toBeLessThanOrEqual(1)
    }
  })

  it('海路条数与既有渡轮航线一致，端点都是真港口，风险低于陆路', () => {
    expect(SEA_ROUTES).toHaveLength(FERRY_ROUTES.length)
    for (const r of SEA_ROUTES) {
      expect(r.mode).toBe('sea')
      expect(r.id).toContain('>')
      expect(r.minutes).toBeGreaterThan(0)
      expect(r.tariff).toBeGreaterThan(0)
      expect(r.banditRisk).toBeLessThan(0.5)
    }
    const landRisk = Math.min(...LAND_ROUTES.map((r) => r.banditRisk))
    const seaRisk = Math.max(...SEA_ROUTES.map((r) => r.banditRisk))
    expect(seaRisk).toBeLessThan(landRisk)
  })

  it('总表 = 陆路 + 海路，id 唯一，按 id/端点查询都取回同一条', () => {
    expect(TRADE_ROUTES).toHaveLength(LAND_ROUTES.length + SEA_ROUTES.length)
    expect(new Set(TRADE_ROUTES.map((r) => r.id)).size).toBe(TRADE_ROUTES.length)
    const land = LAND_ROUTES[0] as TradeRoute
    expect(routeOf(land.id)).toBe(land)
    expect(routesFrom(land.from)).toContain(land)
    expect(routesFrom(land.to)).toContain(land)
    expect(routesBetween(land.from, land.to)).toContain(land)
    expect(routesBetween(land.to, land.from)).toContain(land)
    expect(routeOf('route-no-such')).toBeNull()
    expect(routesFrom('route-no-such')).toEqual([])
  })
})
