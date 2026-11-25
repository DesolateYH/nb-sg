/**
 * 商队贸易路网 —— 陆路与海路的统一抽象：距离、耗时、关税、匪患。
 *
 * 陆路直接取 shared/travel.ts 的驿站最小生成树，海路直接取 coastline 的
 * 渡轮航线；两端从同一份静态表各算各的，不进协议、不进存档、不新起 id
 * 联合类型。关税与匪患是确定性公式，全部 demo 自创（官方无商队数据）。
 */
import { travelEdges, caravanFleet } from '../travel'
import { waystationOf } from '../waystation'
import { ringAt } from '../map'
import { REGIONS } from './regions'
import { FERRY_ROUTES, portOf } from './coastline'
import { STOCK, BUYBACK } from '../npc'
import { itemName } from '../items'
import type { ItemId } from '../types'

export type TradeMode = 'land' | 'sea'

export interface TradeRoute {
  /** 稳定 id：`land:驿站>驿站` 或 `sea:港口>港口` */
  id: string
  mode: TradeMode
  from: string
  to: string
  /** 世界坐标直线距离 */
  distance: number
  /** 走完这一趟的耗时（游戏分钟） */
  minutes: number
  /** 关税（五铢） */
  tariff: number
  /** 匪患风险 0..1，越外层越危险 */
  banditRisk: number
}

const BAND_INDEX = new Map<string, number>(REGIONS.map((r, i) => [r.id, i]))

function bandIndexOfStation(id: string): number {
  const station = waystationOf(id)
  if (!station) return 0
  return BAND_INDEX.get(ringAt(station.x, station.y)) ?? 0
}

/** 陆路耗时：按 200 世界像素一分钟折算，至少一分钟。 */
function landMinutes(distance: number): number {
  return Math.max(1, Math.ceil(distance / 200))
}

/** 陆路关税：里程档 + 目的地驿站车费的十分之一。 */
function landTariff(distance: number, to: string): number {
  const fee = waystationOf(to)?.fee ?? 0
  return Math.ceil(distance / 300) + Math.round(fee / 10)
}

/** 陆路匪患：目的地越靠外越危险，路越长越危险，封顶 0.9。 */
function landRisk(distance: number, to: string): number {
  return Math.min(0.9, 0.08 + bandIndexOfStation(to) * 0.18 + distance / 20000)
}

/** 海路关税：航程档 + 两端更深港口的吃水加成；海路没有驿站车费。 */
function seaTariff(distance: number, from: string, to: string): number {
  const a = portOf(from)
  const b = portOf(to)
  const depth = Math.max(a?.depth ?? 0, b?.depth ?? 0)
  return Math.ceil(distance / 400) + 2 + Math.round(depth / 2)
}

/** 海路匪患：海寇比陆匪少，但跨湾长航线仍需一点风险，封顶 0.35。 */
function seaRisk(distance: number): number {
  return Math.min(0.35, 0.04 + distance / 30000)
}

export const LAND_ROUTES: readonly TradeRoute[] = travelEdges().map((e) => ({
  id: `land:${e.a}>${e.b}`,
  mode: 'land' as const,
  from: e.a,
  to: e.b,
  distance: e.dist,
  minutes: landMinutes(e.dist),
  tariff: landTariff(e.dist, e.b),
  banditRisk: landRisk(e.dist, e.b),
}))

export const SEA_ROUTES: readonly TradeRoute[] = FERRY_ROUTES.map((r) => ({
  id: `sea:${r.id}`,
  mode: 'sea' as const,
  from: r.from,
  to: r.to,
  distance: r.distance,
  minutes: r.minutes,
  tariff: seaTariff(r.distance, r.from, r.to),
  banditRisk: seaRisk(r.distance),
}))

export const TRADE_ROUTES: readonly TradeRoute[] = [...LAND_ROUTES, ...SEA_ROUTES]

const BY_ID = new Map<string, TradeRoute>(TRADE_ROUTES.map((r) => [r.id, r]))

/** 未知 id / 非字符串回退 null，不给下游塞 undefined。 */
export function routeOf(id: string): TradeRoute | null {
  if (typeof id !== 'string') return null
  return BY_ID.get(id) ?? null
}

/** 某端点出发（或到达）的全部路线。坏 id 返回空数组。 */
export function routesFrom(id: string): TradeRoute[] {
  if (typeof id !== 'string') return []
  return TRADE_ROUTES.filter((r) => r.from === id || r.to === id)
}

/** 两端之间的直达路线（不分方向）。无直达或坏 id 返回空数组。 */
export function routesBetween(from: string, to: string): TradeRoute[] {
  if (typeof from !== 'string' || typeof to !== 'string') return []
  return TRADE_ROUTES.filter((r) =>
    (r.from === from && r.to === to) || (r.from === to && r.to === from))
}

export interface CaravanQuote {
  /** 关税（五铢） */
  tariff: number
  /** 预计折损件数 */
  loss: number
  /** 预计送达件数 */
  arrival: number
}

/**
 * 出发前的风险报价。件数必须是安全整数，坏件数退化为空报价；
 * 风险不可判定时按满载拒收（不是当成 0 风险白送）。全程整数运算，
 * 两端同算同值，不进协议。
 */
export function caravanQuote(
  route: TradeRoute | null | undefined, qty: number,
): CaravanQuote {
  if (!route || !Number.isSafeInteger(qty) || qty < 0) {
    return { tariff: 0, loss: 0, arrival: 0 }
  }
  const risk = Number.isFinite(route.banditRisk)
    ? Math.min(1, Math.max(0, route.banditRisk))
    : 1
  const raw = Math.floor(qty * risk)
  const loss = Number.isSafeInteger(raw) ? Math.min(qty, Math.max(0, raw)) : qty
  const tariff = Number.isSafeInteger(route.tariff) && route.tariff > 0 ? route.tariff : 0
  return { tariff, loss, arrival: qty - loss }
}

/** 单次商队货量上限。限住它，下面所有金额乘法都留在安全整数范围内。 */
export const CARGO_CAP = 100000

export interface ProfitQuote {
  itemId: string
  /** 出发地进价（货郎收购价） */
  buy: number
  /** 目的地售价（货郎货架价） */
  sell: number
  spread: number
  qty: number
  /** 预计送达件数（已扣匪患折损） */
  arrival: number
  revenue: number
  cost: number
  profit: number
  tariff: number
}

/**
 * 一趟买卖的利润：复用货郎既有的 BUYBACK/STOCK 两张价表，不另造物价。
 * 按 caravanQuote 的预计送达件数结算，关税与进价都算进成本。
 * 坏货品 / 无售价 / 无价差 / 坏件数一律 null；货量封顶后金额恒为安全整数。
 */
export function routeProfit(
  route: TradeRoute | null | undefined, itemId: string, qty: number,
): ProfitQuote | null {
  if (!route || typeof itemId !== 'string') return null
  if (!Number.isSafeInteger(qty) || qty <= 0 || qty > CARGO_CAP) return null
  if (!Object.prototype.hasOwnProperty.call(STOCK, itemId)
    || !Object.prototype.hasOwnProperty.call(BUYBACK, itemId)) return null
  const buy = BUYBACK[itemId as keyof typeof BUYBACK] as number
  const sell = STOCK[itemId as keyof typeof STOCK] as number
  if (!Number.isSafeInteger(buy) || !Number.isSafeInteger(sell) || sell <= buy) return null
  const spread = sell - buy
  const q = caravanQuote(route, qty)
  const revenue = q.arrival * spread
  const cost = qty * buy + q.tariff
  const profit = revenue - cost
  if (!Number.isSafeInteger(revenue) || !Number.isSafeInteger(cost)
    || !Number.isSafeInteger(profit)) return null
  return {
    itemId, buy, sell, spread, qty, arrival: q.arrival,
    revenue, cost, profit, tariff: q.tariff,
  }
}

/** 路牌：两端真名 + 路种 + 耗时 + 关税 + 风险。坏端点给空串，不写「undefined」。 */
export function routeSign(route: TradeRoute | null | undefined): string {
  if (!route || typeof route.from !== 'string' || typeof route.to !== 'string') return ''
  const sea = route.mode === 'sea'
  const a = sea ? portOf(route.from)?.name : waystationOf(route.from)?.name
  const b = sea ? portOf(route.to)?.name : waystationOf(route.to)?.name
  if (!a || !b) return ''
  return `${a}→${b} · ${sea ? '海路' : '陆路'} · ${route.minutes}分 · 税${route.tariff} · 险${Math.round(route.banditRisk * 100)}%`
}

/** 商路图例四类：陆路 / 海路 / 关税 / 匪患。每次返回新数组。 */
export function tradeLegend(): Array<{ key: string; label: string; color: number }> {
  return [
    { key: 'land', label: '陆路商队', color: 0x8a6b3d },
    { key: 'sea', label: '海路商船', color: 0x3d6b8a },
    { key: 'tariff', label: '关税', color: 0xc9a227 },
    { key: 'bandit', label: '匪患', color: 0x9c3b3b },
  ]
}

export interface CaravanBoardRow {
  id: string
  sign: string
  /** +1 顺行、-1 逆行，与 caravanFleet 同口径 */
  dir: number
}

/** 商队看板：把 fleet 的每条在跑路段换成路牌，坏 tick 由 caravanFleet 兜底。 */
export function caravanBoard(tick: number): CaravanBoardRow[] {
  return caravanFleet(tick).map((unit) => {
    const route = routesBetween(unit.edge.a, unit.edge.b).find((r) => r.mode === 'land')
    return { id: unit.id, sign: route ? routeSign(route) : '', dir: unit.dir }
  })
}

/** 利润文案：坏报价给空串，不把「undefined 五铢」写给玩家。 */
export function profitText(
  route: TradeRoute | null | undefined, itemId: string, qty: number,
): string {
  const q = routeProfit(route, itemId, qty)
  if (!q) return ''
  return `${itemName(q.itemId as ItemId)} ×${q.qty} · 送达${q.arrival} · 净赚${q.profit}五铢`
}

/**
 * R5 路网体检：可注入假路网自证有效，真表零问题。
 * 与 gateNetwork / underworld / veil 的审计同一口径 —— 纯读取、清单可复现。
 */
export interface TradeAuditInput {
  routes?: readonly TradeRoute[]
}

export function auditTradeData(input: TradeAuditInput = {}): string[] {
  const problems: string[] = []
  // 区分「没传 routes」（审真表）与「显式传了空/坏表」（要报问题）
  const routes = input && 'routes' in input ? input.routes : TRADE_ROUTES
  if (!Array.isArray(routes) || routes.length === 0) return ['路线表为空']
  const ids = new Set<string>()
  for (const r of routes) {
    if (!r || typeof r !== 'object') { problems.push('路线不是对象'); continue }
    if (typeof r.id !== 'string' || !r.id) problems.push('路线 id 非法')
    else if (ids.has(r.id)) problems.push(`路线 ${r.id} 重复`)
    else ids.add(r.id)
    if (r.mode !== 'land' && r.mode !== 'sea') problems.push(`路线 ${r.id} 路种非法`)
    if (typeof r.from !== 'string' || !r.from
      || typeof r.to !== 'string' || !r.to || r.from === r.to) {
      problems.push(`路线 ${r.id} 端点非法`)
    } else {
      const sea = r.mode === 'sea'
      const a = sea ? portOf(r.from) : waystationOf(r.from)
      const b = sea ? portOf(r.to) : waystationOf(r.to)
      if (!a || !b) problems.push(`路线 ${r.id} 端点无对应表项`)
    }
    if (!Number.isFinite(r.distance) || r.distance <= 0) problems.push(`路线 ${r.id} 距离非法`)
    if (!Number.isSafeInteger(r.minutes) || r.minutes <= 0) problems.push(`路线 ${r.id} 耗时非法`)
    if (!Number.isSafeInteger(r.tariff) || r.tariff <= 0) problems.push(`路线 ${r.id} 关税非法`)
    if (!Number.isFinite(r.banditRisk) || r.banditRisk < 0 || r.banditRisk > 1) {
      problems.push(`路线 ${r.id} 风险越界`)
    }
  }
  return problems
}

export interface TradeAudit {
  ok: boolean
  problems: string[]
  land: number
  sea: number
  deterministic: boolean
  frozen: boolean
}

/** 整网审计：真表干净、逐条派生确定、导出表冻结。 */
export function auditTradeRoutes(): TradeAudit {
  const problems = auditTradeData()
  let deterministic = true
  for (const r of TRADE_ROUTES) {
    if (routeSign(r) !== routeSign(r)
      || JSON.stringify(caravanQuote(r, 10)) !== JSON.stringify(caravanQuote(r, 10))
      || JSON.stringify(routeProfit(r, 'jinchuangyao', 10))
        !== JSON.stringify(routeProfit(r, 'jinchuangyao', 10))) deterministic = false
  }
  const frozen = Object.isFrozen(TRADE_ROUTES) && TRADE_ROUTES.every((r) => Object.isFrozen(r))
    && Object.isFrozen(LAND_ROUTES) && Object.isFrozen(SEA_ROUTES)
  return {
    ok: problems.length === 0 && deterministic && frozen,
    problems,
    land: LAND_ROUTES.length,
    sea: SEA_ROUTES.length,
    deterministic,
    frozen,
  }
}

// 路网是全局常量：外部误改一条关税会让所有报价与图例悄悄漂移。
for (const r of TRADE_ROUTES) Object.freeze(r)
Object.freeze(LAND_ROUTES)
Object.freeze(SEA_ROUTES)
Object.freeze(TRADE_ROUTES)
