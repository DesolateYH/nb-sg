/**
 * 商队贸易路网 —— 陆路与海路的统一抽象：距离、耗时、关税、匪患。
 *
 * 陆路直接取 shared/travel.ts 的驿站最小生成树，海路直接取 coastline 的
 * 渡轮航线；两端从同一份静态表各算各的，不进协议、不进存档、不新起 id
 * 联合类型。关税与匪患是确定性公式，全部 demo 自创（官方无商队数据）。
 */
import { travelEdges } from '../travel'
import { waystationOf } from '../waystation'
import { ringAt } from '../map'
import { REGIONS } from './regions'
import { FERRY_ROUTES, portOf } from './coastline'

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
