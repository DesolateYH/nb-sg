/**
 * 九域图志汇总 —— 把既有的分区图志 / 人口普查 / 港口 / 幽墟层级 / 商队路线
 * 五张纯数据表汇总成一份索引，供大地图总览页一次读完。
 *
 * 不新增坐标表、不进协议、不进存档：每一栏都从源表现算并逐项浅拷，
 * 源表一改这里自动跟着变。名字/数值全部沿用既有模块，不在本文件另抄常量。
 */
import { worldAtlas, type AtlasRegion, type AtlasLandmark } from './atlas'
import { mapCensus, type Census } from './census'
import { PORTS, type Port } from './coastline'
import { LAYERS, type UnderworldLayer } from './underworld'
import { TRADE_ROUTES, type TradeRoute } from './tradeRoutes'
import type { Town } from './towns'

/** 总览页的一行港口：只留玩家会读的字段，坐标与吃水原样带出。 */
export interface AtlasPort {
  id: string
  name: string
  province: string
  x: number
  y: number
  depth: number
}

/** 总览页的一行幽墟层级：层名、深度、腐蚀基数。 */
export interface AtlasLayer {
  index: number
  id: string
  name: string
  corruptionBase: number
}

/** 总览页的一行商路：端点与关税，不把整条路线对象外泄。 */
export interface AtlasRoute {
  id: string
  mode: TradeRoute['mode']
  from: string
  to: string
  tariff: number
}

export interface GrandAtlas {
  regions: AtlasRegion[]
  towns: Town[]
  landmarks: AtlasLandmark[]
  census: Census
  ports: AtlasPort[]
  layers: AtlasLayer[]
  routes: AtlasRoute[]
}

/** 五表汇总：每次现算并逐项浅拷，调用方改返回值不会污染源表。 */
export function grandAtlas(): GrandAtlas {
  const atlas = worldAtlas()
  return {
    regions: atlas.regions.map((r) => ({ ...r })),
    towns: atlas.towns.map((t) => ({ ...t })),
    landmarks: atlas.landmarks.map((l) => ({ ...l })),
    census: mapCensus(),
    ports: PORTS.map((p: Port) => ({
      id: p.id, name: p.name, province: p.province,
      x: p.x, y: p.y, depth: p.depth,
    })),
    layers: LAYERS.map((l: UnderworldLayer) => ({
      index: l.index, id: l.id, name: l.name, corruptionBase: l.corruptionBase,
    })),
    routes: TRADE_ROUTES.map((r) => ({
      id: r.id, mode: r.mode, from: r.from, to: r.to, tariff: r.tariff,
    })),
  }
}

export interface GrandAtlasCounts {
  regions: number
  towns: number
  landmarks: number
  ports: number
  layers: number
  routes: number
  total: number
}

/** 各栏计数与其合计，全部现算；total 是六栏之和，不是另抄的常量。 */
export function grandAtlasCounts(): GrandAtlasCounts {
  const a = grandAtlas()
  const counts = {
    regions: a.regions.length,
    towns: a.towns.length,
    landmarks: a.landmarks.length,
    ports: a.ports.length,
    layers: a.layers.length,
    routes: a.routes.length,
  }
  return {
    ...counts,
    total: counts.regions + counts.towns + counts.landmarks
      + counts.ports + counts.layers + counts.routes,
  }
}
