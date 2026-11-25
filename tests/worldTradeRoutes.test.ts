/**
 * 商队贸易路网（shared/world/tradeRoutes.ts）的行为测试。
 *
 * 纯数据派生：陆路从既有驿站图取，海路从既有渡轮航线取；关税、耗时与
 * 匪患全是确定性公式。不进协议、不进存档。
 */
import { describe, it, expect } from 'vitest'
import {
  LAND_ROUTES, SEA_ROUTES, TRADE_ROUTES,
  routeOf, routesFrom, routesBetween, caravanQuote, routeProfit,
  CARGO_CAP, routeSign, tradeLegend, caravanBoard, profitText,
  auditTradeData, auditTradeRoutes,
} from '../shared/world/tradeRoutes'
import { caravanFleet } from '../shared/travel'
import { itemName } from '../shared/items'
import { waystationOf } from '../shared/waystation'
import { STOCK, BUYBACK } from '../shared/npc'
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

describe('caravanQuote —— 坏值与极值守门', () => {
  const route = LAND_ROUTES[0]

  it('合法货物给出关税、折损与送达，逐字确定', () => {
    const q = caravanQuote(route, 10)
    expect(q.tariff).toBe(route.tariff)
    expect(q.loss).toBe(Math.floor(10 * route.banditRisk))
    expect(q.arrival).toBe(10 - q.loss)
    expect(caravanQuote(route, 10)).toEqual(q)
    expect(caravanQuote(route, 0)).toEqual({ tariff: route.tariff, loss: 0, arrival: 0 })
  })

  it('非安全整数 / 负数 / 超大件数一律退化为空报价，不产 NaN', () => {
    for (const qty of [NaN, Infinity, -Infinity, -1, 2.5, 1e308, Number.MAX_SAFE_INTEGER + 1]) {
      expect(caravanQuote(route, qty)).toEqual({ tariff: 0, loss: 0, arrival: 0 })
    }
  })

  it('坏路线保守全额折损，坏风险按满载拒收；风险越界夹到 0..1', () => {
    expect(caravanQuote(null, 10)).toEqual({ tariff: 0, loss: 0, arrival: 0 })
    expect(caravanQuote(undefined, 10)).toEqual({ tariff: 0, loss: 0, arrival: 0 })
    const badRisk = { ...route, banditRisk: NaN } as TradeRoute
    expect(caravanQuote(badRisk, 10)).toEqual({ tariff: route.tariff, loss: 10, arrival: 0 })
    const over = { ...route, banditRisk: 5 } as TradeRoute
    expect(caravanQuote(over, 10).loss).toBe(10)
    const under = { ...route, banditRisk: -1 } as TradeRoute
    expect(caravanQuote(under, 10).loss).toBe(0)
    const badTariff = { ...route, tariff: NaN } as TradeRoute
    expect(caravanQuote(badTariff, 10).tariff).toBe(0)
  })

  it('极端安全整数件数：折损不越界、送达非负且仍是安全整数', () => {
    const q = caravanQuote(route, Number.MAX_SAFE_INTEGER)
    expect(q.loss).toBeGreaterThanOrEqual(0)
    expect(q.loss).toBeLessThanOrEqual(Number.MAX_SAFE_INTEGER)
    expect(q.arrival).toBeGreaterThanOrEqual(0)
    expect(Number.isSafeInteger(q.arrival)).toBe(true)
  })
})

describe('routeProfit —— 与既有货郎价表集成', () => {
  const land = LAND_ROUTES[0]
  const item = 'jinchuangyao'

  it('买价取 BUYBACK、卖价取 STOCK，利润按实际送达件数结算', () => {
    const quote = routeProfit(land, item, 10)
    expect(quote).not.toBeNull()
    const q = quote!
    expect(q.itemId).toBe(item)
    expect(q.buy).toBe(BUYBACK[item])
    expect(q.sell).toBe(STOCK[item])
    expect(q.spread).toBe(STOCK[item]! - BUYBACK[item]!)
    expect(q.arrival).toBe(caravanQuote(land, 10).arrival)
    expect(q.revenue).toBe(q.arrival * q.spread)
    expect(q.cost).toBe(10 * q.buy + land.tariff)
    expect(q.profit).toBe(q.revenue - q.cost)
    expect(routeProfit(land, item, 10)).toEqual(q)
  })

  it('海路同样可结算，关税取路线自身的 tariff', () => {
    const sea = SEA_ROUTES[0]
    const q = routeProfit(sea, item, 20)!
    expect(q.tariff).toBe(sea.tariff)
    expect(q.cost).toBe(20 * q.buy + sea.tariff)
    expect(q.arrival).toBe(caravanQuote(sea, 20).arrival)
  })

  it('坏货品 id / 无价物品 / 坏件数 / 坏路线一律 null', () => {
    for (const id of ['toString', '__proto__', 'no-such', '', 42] as unknown as string[]) {
      expect(routeProfit(land, id, 10)).toBeNull()
    }
    expect(routeProfit(land, 'diaopi', 10)).toBeNull() // 只有收购价、没有售价，算不出利润
    expect(routeProfit(land, item, 0)).toBeNull()
    expect(routeProfit(land, item, NaN)).toBeNull()
    expect(routeProfit(land, item, CARGO_CAP + 1)).toBeNull()
    expect(routeProfit(null, item, 10)).toBeNull()
  })

  it('超大合法货量仍不溢出安全整数', () => {
    const q = routeProfit(land, item, CARGO_CAP)!
    expect(Number.isSafeInteger(q.revenue)).toBe(true)
    expect(Number.isSafeInteger(q.cost)).toBe(true)
    expect(Number.isSafeInteger(q.profit)).toBe(true)
  })
})

describe('商路文案与图例 —— 派生呈现', () => {
  const land = LAND_ROUTES[0]
  const sea = SEA_ROUTES[0]

  it('路牌点名两端、路种、耗时、关税与风险，坏路线给空串', () => {
    const sign = routeSign(land)
    expect(sign).toContain(waystationOf(land.from as never)!.name)
    expect(sign).toContain(waystationOf(land.to as never)!.name)
    expect(sign).toContain('陆路')
    expect(sign).toContain(`${land.minutes}`)
    expect(sign).toContain(`${land.tariff}`)
    expect(sign).toContain(`${Math.round(land.banditRisk * 100)}%`)
    expect(routeSign(sea)).toContain('海路')
    expect(routeSign(null)).toBe('')
    expect(routeSign({ ...land, from: 'no-such' } as TradeRoute)).toBe('')
  })

  it('图例四类，每次返回新数组且改动不污染', () => {
    const rows = tradeLegend()
    expect(rows.map((r) => r.key)).toEqual(['land', 'sea', 'tariff', 'bandit'])
    expect(tradeLegend()).not.toBe(rows)
    rows[0].label = '改过'
    expect(tradeLegend()[0].label).not.toBe('改过')
  })

  it('商队看板逐队给出真实路段路牌，坏 tick 与 0 同读法且确定', () => {
    const tick = 1234
    const board = caravanBoard(tick)
    const fleet = caravanFleet(tick)
    expect(board).toHaveLength(fleet.length)
    for (let i = 0; i < board.length; i++) {
      expect(board[i].id).toBe(fleet[i].id)
      expect(board[i].sign.length).toBeGreaterThan(0)
    }
    expect(caravanBoard(tick)).toEqual(board)
    expect(caravanBoard(NaN)).toEqual(caravanBoard(0))
  })

  it('利润文案点名货物与净赚，坏报价给空串', () => {
    const text = profitText(land, 'jinchuangyao', 10)
    const q = routeProfit(land, 'jinchuangyao', 10)!
    expect(text).toContain(itemName('jinchuangyao'))
    expect(text).toContain(`${q.arrival}`)
    expect(text).toContain(`${q.profit}`)
    expect(profitText(land, 'no-such', 10)).toBe('')
    expect(profitText(null, 'jinchuangyao', 10)).toBe('')
  })
})

describe('tradeRoutes 审计 —— R5 不变量与确定性', () => {
  it('真表零问题，报告陆海计数正确、确定且冻结', () => {
    expect(auditTradeData()).toEqual([])
    const report = auditTradeRoutes()
    expect(report.ok).toBe(true)
    expect(report.problems).toEqual([])
    expect(report.land).toBe(LAND_ROUTES.length)
    expect(report.sea).toBe(SEA_ROUTES.length)
    expect(report.deterministic).toBe(true)
    expect(report.frozen).toBe(true)
    expect(report).toEqual(auditTradeRoutes())
  })

  it('注入坏路网：重复 id / 坏路种 / 坏端点 / 坏数值都被抓出', () => {
    const good = LAND_ROUTES[0]
    const bad = [
      { ...good },
      { ...good, id: good.id },
      { ...good, id: 'x-bad-mode', mode: 'air' },
      { ...good, id: 'x-bad-end', from: 'no-such' },
      {
        ...good, id: 'x-bad-num', distance: NaN,
        minutes: 0, tariff: -1, banditRisk: 5,
      },
    ] as unknown as TradeRoute[]
    const problems = auditTradeData({ routes: bad })
    expect(problems.some((p) => p.includes('重复'))).toBe(true)
    expect(problems.some((p) => p.includes('路种'))).toBe(true)
    expect(problems.some((p) => p.includes('端点'))).toBe(true)
    expect(problems.some((p) => p.includes('距离'))).toBe(true)
    expect(problems.some((p) => p.includes('耗时'))).toBe(true)
    expect(problems.some((p) => p.includes('关税'))).toBe(true)
    expect(problems.some((p) => p.includes('风险'))).toBe(true)
    expect(auditTradeData({ routes: null as never })).toEqual(['路线表为空'])
  })

  it('每条真路线派生逐字确定：路牌/报价/利润两次调用相等', () => {
    for (const r of TRADE_ROUTES) {
      expect(routeSign(r)).toBe(routeSign(r))
      expect(caravanQuote(r, 10)).toEqual(caravanQuote(r, 10))
      expect(routeProfit(r, 'jinchuangyao', 10)).toEqual(routeProfit(r, 'jinchuangyao', 10))
    }
  })

  it('导出表冻结，误改路线数值会抛错', () => {
    expect(Object.isFrozen(TRADE_ROUTES)).toBe(true)
    expect(Object.isFrozen(LAND_ROUTES)).toBe(true)
    const r = TRADE_ROUTES[0] as { tariff: number }
    const before = r.tariff
    let threw = false
    try { r.tariff = 9999 } catch { threw = true }
    expect(threw).toBe(true)
    expect(TRADE_ROUTES[0].tariff).toBe(before)
  })
})
