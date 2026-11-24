/**
 * 海岸线 —— 九域大世界的海岸曲线、港口锚点与渡轮航线。
 *
 * 纯数据派生：曲线由确定性谐波公式现算，港口锚点挂在曲线上，航线两端引用
 * 港口 id。不进协议、不进存档、不新起 WaystationId —— 九域是坐标系层面的
 * 扩展，旧地图「中州·巴郡」保持原样。
 *
 * ⚠ 港口名、渡轮票价与航行时长是 demo 自创（官方考据没有海路表）。
 */
import { MAP_W } from '../constants'

/** 全域海岸线的坐标域。与 WORLD_SCALE=3 的大世界对齐（28800²）。 */
export const COAST_DOMAIN = {
  width: MAP_W * 3,
  height: MAP_W * 3,
} as const

export interface CoastPoint {
  /** 沿曲线的归一化参数 [0,1] */
  t: number
  x: number
  y: number
}

/**
 * 海岸曲线：横向贯穿全域的一条基线 + 三段不同频率的谐波。
 * 没有随机源 —— 同一 t 必须永远采到同一点，否则港口会随时间漂离海岸。
 */
const BASE_Y = COAST_DOMAIN.height * 0.62
const HARMONICS = [
  { amp: 900, freq: 3, phase: 0.4 },
  { amp: 420, freq: 7, phase: 1.9 },
  { amp: 150, freq: 13, phase: 0.7 },
] as const

/** 采海岸线上 t∈[0,1] 的点。越界 t 夹到端点，坏值退回起点。 */
export function coastPointAt(t: number): CoastPoint {
  const u = Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0
  let y = BASE_Y
  for (const h of HARMONICS) {
    y += h.amp * Math.sin(2 * Math.PI * h.freq * u + h.phase)
  }
  return { t: u, x: u * COAST_DOMAIN.width, y }
}

/** 把曲线离散成折线，steps 段 → steps+1 个点。 */
export function coastPolyline(steps: number): CoastPoint[] {
  const n = Number.isFinite(steps) ? Math.max(1, Math.floor(steps)) : 16
  const out: CoastPoint[] = []
  for (let i = 0; i <= n; i++) out.push(coastPointAt(i / n))
  return out
}

/** 港口锚点：t 决定岸线位置，offset 把锚点推到岸上（正）或水上（负）。 */
const PORT_ANCHORS = [
  { id: 'donglai', name: '东莱渡', t: 0.08, offset: 130, province: '东莱', depth: 6 },
  { id: 'haimen', name: '海门埠', t: 0.20, offset: -90, province: '东海', depth: 9 },
  { id: 'langya', name: '琅琊港', t: 0.32, offset: 140, province: '东莱', depth: 5 },
  { id: 'penglai', name: '蓬莱津', t: 0.44, offset: -110, province: '东海', depth: 8 },
  { id: 'wusong', name: '吴淞口', t: 0.56, offset: 120, province: '东海', depth: 7 },
  { id: 'yuegang', name: '月港', t: 0.68, offset: -80, province: '南疆', depth: 10 },
  { id: 'qiongya', name: '琼崖渡', t: 0.80, offset: 150, province: '南疆', depth: 4 },
  { id: 'xiangshan', name: '象山埠', t: 0.92, offset: -100, province: '东莱', depth: 6 },
] as const

export type PortId = (typeof PORT_ANCHORS)[number]['id']

export interface Port {
  id: PortId
  name: string
  /** 所属域（九域名，取自 WORLD_DESIGN 的域表，不另建省份表） */
  province: string
  x: number
  y: number
  /** 吃水深度（尺），渡轮靠岸潮位要求由此派生 */
  depth: number
  /** 锚点所在的曲线参数 */
  t: number
}

/** 港口坐标从曲线现算：改采样公式，港口自动跟着海岸走。 */
export const PORTS: readonly Port[] = PORT_ANCHORS.map((a) => {
  const p = coastPointAt(a.t)
  return {
    id: a.id, name: a.name, province: a.province,
    x: p.x, y: p.y + a.offset, depth: a.depth, t: a.t,
  }
})

const PORT_BY_ID = new Map<PortId, Port>(PORTS.map((p) => [p.id, p]))

/** 未知 id / 非字符串回退 null，不给下游塞 undefined。 */
export function portOf(id: string): Port | null {
  if (typeof id !== 'string') return null
  return PORT_BY_ID.get(id as PortId) ?? null
}

export interface FerryRoute {
  /** 稳定 id：from>to，正反查都命中同一条 */
  id: string
  from: PortId
  to: PortId
  distance: number
  /** 航行时长（游戏分钟） */
  minutes: number
  /** 船票（五铢） */
  fare: number
  /** 最低可通航潮位（潮汐归一化值 [-1,1]） */
  minTide: number
}

/** 相邻港口连成一条沿海航线，再加两条跨湾捷径。 */
const FERRY_LINKS: readonly (readonly [PortId, PortId])[] = [
  ['donglai', 'haimen'], ['haimen', 'langya'], ['langya', 'penglai'],
  ['penglai', 'wusong'], ['wusong', 'yuegang'], ['yuegang', 'qiongya'],
  ['qiongya', 'xiangshan'], ['haimen', 'penglai'], ['wusong', 'qiongya'],
]

function makeRoute(from: PortId, to: PortId): FerryRoute {
  const a = PORT_BY_ID.get(from)!
  const b = PORT_BY_ID.get(to)!
  const distance = Math.hypot(a.x - b.x, a.y - b.y)
  return {
    id: `${from}>${to}`,
    from, to,
    distance,
    minutes: Math.max(1, Math.ceil(distance / 6)),
    fare: Math.max(1, Math.ceil(distance / 120) + 2),
    minTide: -0.3,
  }
}

export const FERRY_ROUTES: readonly FerryRoute[] = FERRY_LINKS.map(([a, b]) => makeRoute(a, b))

/** 某个港口发出的全部航线（含到达）。未知 id 返回空数组。 */
export function ferryRoutesFrom(id: string): FerryRoute[] {
  if (typeof id !== 'string') return []
  return FERRY_ROUTES.filter((r) => r.from === id || r.to === id)
}

/** 两港之间的直达航线，无直达返回 null。正反同条。 */
export function ferryBetween(from: string, to: string): FerryRoute | null {
  if (typeof from !== 'string' || typeof to !== 'string') return null
  return FERRY_ROUTES.find((r) =>
    (r.from === from && r.to === to) || (r.from === to && r.to === from)) ?? null
}
