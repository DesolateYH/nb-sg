/**
 * 九域图志汇总 —— 把既有的分区图志 / 人口普查 / 港口 / 幽墟层级 / 商队路线
 * 五张纯数据表汇总成一份索引，供大地图总览页一次读完。
 *
 * 不新增坐标表、不进协议、不进存档：每一栏都从源表现算并逐项浅拷，
 * 源表一改这里自动跟着变。名字/数值全部沿用既有模块，不在本文件另抄常量。
 */
import {
  worldAtlas, atlasLegendRows, type AtlasRegion, type AtlasLandmark,
} from './atlas'
import { mapCensus, type Census } from './census'
import { PORTS, type Port } from './coastline'
import { LAYERS, type UnderworldLayer } from './underworld'
import { TRADE_ROUTES, type TradeRoute } from './tradeRoutes'
import type { Town } from './towns'
import { waystationOf } from '../waystation'
import { ringAt } from '../map'
import { MAP_H, MAP_W } from '../constants'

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

/**
 * 汇总表的查询入口。外部可能递来坏对象/坏 id/坏下标：一律 null，
 * 不让 undefined 流进下游的 `.name` 或用负数下标折回数组末尾。
 */
function rows<T>(a: GrandAtlas | null | undefined, key: keyof GrandAtlas): T[] {
  if (!a || typeof a !== 'object') return []
  const list = a[key]
  return Array.isArray(list) ? list as T[] : []
}

function byId<T extends { id: string }>(a: GrandAtlas | null | undefined, key: keyof GrandAtlas, id: string): T | null {
  if (typeof id !== 'string') return null
  return rows<T>(a, key).find((r) => r.id === id) ?? null
}

function atIndex<T>(a: GrandAtlas | null | undefined, key: keyof GrandAtlas, index: number): T | null {
  if (!Number.isInteger(index) || index < 0) return null
  return rows<T>(a, key)[index] ?? null
}

export function atlasRegionOf(a: GrandAtlas | null | undefined, id: string): AtlasRegion | null {
  return byId<AtlasRegion>(a, 'regions', id)
}

export function atlasPortOf(a: GrandAtlas | null | undefined, id: string): AtlasPort | null {
  return byId<AtlasPort>(a, 'ports', id)
}

export function atlasRouteOf(a: GrandAtlas | null | undefined, id: string): AtlasRoute | null {
  return byId<AtlasRoute>(a, 'routes', id)
}

export function atlasLayerAt(a: GrandAtlas | null | undefined, index: number): AtlasLayer | null {
  return atIndex<AtlasLayer>(a, 'layers', index)
}

export function atlasLandmarkAt(
  a: GrandAtlas | null | undefined, index: number,
): AtlasLandmark | null {
  return atIndex<AtlasLandmark>(a, 'landmarks', index)
}

export interface AtlasLinkRow {
  kind: 'route' | 'landmark' | 'layer'
  id: string
  label: string
  detail: string
}

/**
 * 图志交叉引用：把商路端点、地标所属带、幽墟层级都换成玩家读得懂的真名。
 * 名字一律从汇总表与既有驿站表取，坏引用退回 id 本身而不是 undefined。
 */
export function grandAtlasLinks(a: GrandAtlas | null | undefined): AtlasLinkRow[] {
  const routes = rows<AtlasRoute>(a, 'routes')
  const landmarks = rows<AtlasLandmark>(a, 'landmarks')
  const layers = rows<AtlasLayer>(a, 'layers')
  if (routes.length === 0 && landmarks.length === 0 && layers.length === 0) return []
  const out: AtlasLinkRow[] = []
  for (const r of routes) {
    const sea = r.mode === 'sea'
    const from = sea ? atlasPortOf(a, r.from)?.name ?? r.from : waystationOf(r.from)?.name ?? r.from
    const to = sea ? atlasPortOf(a, r.to)?.name ?? r.to : waystationOf(r.to)?.name ?? r.to
    out.push({
      kind: 'route', id: r.id, label: `${from}→${to}`,
      detail: `${sea ? '海路' : '陆路'} · 税${r.tariff}`,
    })
  }
  for (const l of landmarks) {
    out.push({
      kind: 'landmark', id: l.id, label: l.name,
      detail: `${atlasRegionOf(a, l.band)?.name ?? l.band} · ${l.x},${l.y}`,
    })
  }
  for (const l of layers) {
    out.push({
      kind: 'layer', id: l.id, label: l.name,
      detail: `第${l.index + 1}层 · 腐蚀${l.corruptionBase}`,
    })
  }
  return out
}

/** 图志摘要：六栏计数 + 全部分区名，坏汇总给空串不写「undefined」。 */
export function grandAtlasText(a: GrandAtlas | null | undefined): string {
  if (!a || typeof a !== 'object' || !Array.isArray(a.regions)) return ''
  const counts = {
    regions: rows<AtlasRegion>(a, 'regions').length,
    towns: rows<Town>(a, 'towns').length,
    landmarks: rows<AtlasLandmark>(a, 'landmarks').length,
    ports: rows<AtlasPort>(a, 'ports').length,
    layers: rows<AtlasLayer>(a, 'layers').length,
    routes: rows<AtlasRoute>(a, 'routes').length,
  }
  const names = rows<AtlasRegion>(a, 'regions').map((r) => r.name).join('、')
  return `九域图志：${counts.regions}分区、${counts.towns}城镇、${counts.landmarks}地标、${counts.ports}港口、${counts.layers}幽墟层、${counts.routes}商路。分区：${names}。`
}

export interface GrandAtlasLegendRow {
  band: string
  name: string
  fill: number
  levelText: string
  mobs: number
  gather: number
  waystations: number
  landmarks: number
}

/** 图例逐带：色号与地名取 atlasLegendRows，内容计数取汇总里的 census。 */
export function grandAtlasLegend(a: GrandAtlas | null | undefined): GrandAtlasLegendRow[] {
  const regions = rows<AtlasRegion>(a, 'regions')
  if (regions.length === 0) return []
  const palette = atlasLegendRows()
  const bands = a && typeof a === 'object' && a.census && Array.isArray(a.census.bands)
    ? a.census.bands : []
  return regions.map((r) => {
    const base = palette.find((p) => p.band === r.id)
    const count = bands.find((b) => b.band === r.id)
    return {
      band: r.id,
      name: base?.name ?? r.name,
      fill: base?.fill ?? 0x888888,
      levelText: r.levelText,
      mobs: count?.mobs ?? 0,
      gather: count?.gather ?? 0,
      waystations: count?.waystations ?? 0,
      landmarks: count?.landmarks ?? 0,
    }
  })
}

/**
 * R5 汇总体检：可注入假汇总自证有效，真汇总零问题。
 * 与 gateNetwork / tradeRoutes 的审计同一口径 —— 纯读取、清单可复现。
 */
export function auditGrandAtlasData(
  a: GrandAtlas | null | undefined = grandAtlas(),
): string[] {
  if (!a || typeof a !== 'object') return ['汇总对象非法']
  const problems: string[] = []
  const checkIds = (list: Array<{ id: string }>, label: string) => {
    const seen = new Set<string>()
    for (const row of list) {
      if (!row || typeof row.id !== 'string' || !row.id) {
        problems.push(`${label} id 非法`)
        continue
      }
      if (seen.has(row.id)) problems.push(`${label} ${row.id} 重复`)
      seen.add(row.id)
    }
    return seen
  }
  const regionIds = checkIds(rows<AtlasRegion>(a, 'regions'), '分区')
  checkIds(rows<Town>(a, 'towns'), '城镇')
  checkIds(rows<AtlasLandmark>(a, 'landmarks'), '地标')
  checkIds(rows<AtlasPort>(a, 'ports'), '港口')
  checkIds(rows<AtlasRoute>(a, 'routes'), '商路')

  for (const l of rows<AtlasLandmark>(a, 'landmarks')) {
    if (!regionIds.has(l.band)) problems.push(`地标 ${l.id} 所属带不存在`)
    const finite = Number.isFinite(l.x) && Number.isFinite(l.y)
    if (!finite) problems.push(`地标 ${l.id} 坐标非法`)
    // 复用 landmarks.ts/auditLandmarks 的在图内判据；越远坐标 ringAt 恒回最外带，
    // 光靠判带抓不到「挪出地图还给乱石岗」这种伪造。
    else if (l.x < 0 || l.x > MAP_W || l.y < 0 || l.y > MAP_H) {
      problems.push(`地标 ${l.id} 坐标出图 (${l.x},${l.y})`)
    }
    // 复用 landmarks.ts/auditLandmarks 的判据：坐标的 ringAt 才是带归属的唯一标准，
    // 自称的 band 只是展示字段。伪造 band 或挪动坐标都能在这里被抓出来。
    // 非有限坐标下 ringAt 恒回竹林，判带没有意义，只报"坐标非法"避免误导。
    if (finite && ringAt(l.x, l.y) !== l.band) {
      problems.push(`地标 ${l.id} 错带：ringAt=${ringAt(l.x, l.y)} 自称 ${l.band}`)
    }
  }
  for (const p of rows<AtlasPort>(a, 'ports')) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) problems.push(`港口 ${p.id} 坐标非法`)
  }
  const layerIndexes = new Set<number>()
  for (const l of rows<AtlasLayer>(a, 'layers')) {
    if (!Number.isInteger(l.index) || l.index < 0) problems.push(`层级 ${l.id} 下标非法`)
    else if (layerIndexes.has(l.index)) problems.push(`层级 ${l.id} 下标重复`)
    else layerIndexes.add(l.index)
  }
  for (const r of rows<AtlasRoute>(a, 'routes')) {
    if (!Number.isSafeInteger(r.tariff) || r.tariff <= 0) problems.push(`商路 ${r.id} 关税非法`)
    // grandAtlasLinks 对海路端点走的是 atlasPortOf 取真名；端点查不到港口时
    // 它会静默退回裸 id。这里按同一条查表口径把这种坏引用抓出来。
    // 陆路端点走驿站表，不使用港口，故不做此检查。
    if (r.mode === 'sea') {
      // 端点来自汇总对象，可能是非字符串；String() 保证 Symbol 等值也能安全写进提示。
      // grandAtlasLinks 取的是港口真名；只有 id 命中、name 却是空/坏值的端口同样
      // 会让交叉引用退化成裸 id，所以这里按同一口径一并核掉。
      const fromPort = atlasPortOf(a, r.from)
      if (!fromPort) problems.push(`海路 ${String(r.id)} 端点起点港口不存在：${String(r.from)}`)
      else if (typeof fromPort.name !== 'string' || fromPort.name.trim() === '') {
        problems.push(`海路 ${String(r.id)} 端点起点无真名：${String(r.from)}`)
      }
      const toPort = atlasPortOf(a, r.to)
      if (!toPort) problems.push(`海路 ${String(r.id)} 端点终点港口不存在：${String(r.to)}`)
      else if (typeof toPort.name !== 'string' || toPort.name.trim() === '') {
        problems.push(`海路 ${String(r.id)} 端点终点无真名：${String(r.to)}`)
      }
    }
  }

  const census = a.census
  if (!census || !Array.isArray(census.bands)) {
    problems.push('普查表非法')
  } else {
    for (const key of ['mobs', 'gather', 'waystations', 'landmarks'] as const) {
      const summed = census.bands.reduce((n, b) => n + (Number.isFinite(b[key]) ? b[key] : 0), 0)
      if (summed !== census[key]) problems.push(`普查 ${key} 与分带合计不符`)
    }
  }
  return problems
}

export interface GrandAtlasAudit {
  ok: boolean
  problems: string[]
  regions: number
  routes: number
  deterministic: boolean
}

/** 整份图志审计：数据干净、两次汇总与交叉引用逐字确定。 */
export function auditGrandAtlas(): GrandAtlasAudit {
  const a = grandAtlas()
  const problems = auditGrandAtlasData(a)
  const deterministic = JSON.stringify(a) === JSON.stringify(grandAtlas())
    && JSON.stringify(grandAtlasLinks(a)) === JSON.stringify(grandAtlasLinks(grandAtlas()))
  return {
    ok: problems.length === 0 && deterministic,
    problems,
    regions: a.regions.length,
    routes: a.routes.length,
    deterministic,
  }
}
