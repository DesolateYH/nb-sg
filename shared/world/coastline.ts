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
import { townOf } from './towns'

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

/** 折线采样上限：坏调用不该一次性申请上百万个点把主线程卡死。 */
const MAX_POLYLINE_STEPS = 4096

/** 把曲线离散成折线，steps 段 → steps+1 个点；步数夹到 [1,4096]。 */
export function coastPolyline(steps: number): CoastPoint[] {
  const n = Number.isFinite(steps)
    ? Math.min(MAX_POLYLINE_STEPS, Math.max(1, Math.floor(steps))) : 16
  const out: CoastPoint[] = []
  for (let i = 0; i <= n; i++) out.push(coastPointAt(i / n))
  return out
}

/** 投影搜索的分辨率：256 段足够把最近点误差压到几像素内。 */
const PROJECTION_STEPS = 256

/**
 * 离 (x,y) 最近的海岸点。固定 256 段折线上逐段投影，返回落在曲线上的真点，
 * 不返回折线顶点 —— 否则港口/迷雾标记会按段跳。坏坐标回退到曲线中点。
 */
export function nearestCoastPoint(x: number, y: number): CoastPoint {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return coastPointAt(0.5)
  let bestD = Infinity
  let bestT = 0
  const a = coastPointAt(0)
  for (let i = 0; i < PROJECTION_STEPS; i++) {
    const b = coastPointAt((i + 1) / PROJECTION_STEPS)
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len2 = dx * dx + dy * dy
    let u = len2 > 0 ? ((x - a.x) * dx + (y - a.y) * dy) / len2 : 0
    u = Math.min(1, Math.max(0, u))
    const d = Math.hypot(x - (a.x + u * dx), y - (a.y + u * dy))
    if (d < bestD) {
      bestD = d
      bestT = (i + u) / PROJECTION_STEPS
    }
    a.x = b.x
    a.y = b.y
  }
  return coastPointAt(bestT)
}

/**
 * 到海岸的最短距离。坏坐标返回 Infinity（「不可判定」），而不是 0 ——
 * 0 会被下游当成「就在岸边」而放行靠岸。
 */
export function distanceToCoast(x: number, y: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return Infinity
  const p = nearestCoastPoint(x, y)
  return Math.hypot(x - p.x, y - p.y)
}

/** 半径内的港口；半径必须有限且非负，坏输入返回空数组。 */
export function portsNear(x: number, y: number, radius: number): Port[] {
  if (!Number.isFinite(x) || !Number.isFinite(y)
    || !Number.isFinite(radius) || radius < 0) return []
  return PORTS.filter((p) => Math.hypot(x - p.x, y - p.y) <= radius)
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

/**
 * 一条航线的最低通航潮位由**两端更深的那个港口**决定：
 * 吃水 4 尺约 -0.12，10 尺约 0.6，封顶 0.8（最高潮才让最深船进）。
 * 取 max 而不是 min —— 浅港能进的时候深港进不去，整条船都得等。
 */
export function minTideForDepth(depth: number): number {
  if (!Number.isFinite(depth)) return 0.8
  return Math.min(0.8, Math.max(-0.6, -0.6 + depth * 0.12))
}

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
    minTide: Math.max(minTideForDepth(a.depth), minTideForDepth(b.depth)),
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

/** 与既有 TOWNS 的挂靠关系：城镇不存港口 id，按坐标现算最近的真港口。 */
export interface TownPortLink {
  townId: string
  port: Port
  distance: number
}

/** 离给定坐标最近的港口；坏坐标返回 null，不让 NaN 混进距离。 */
export function nearestPortTo(x: number, y: number): TownPortLink | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  let best: Port | null = null
  let bestD = Infinity
  for (const p of PORTS) {
    const d = Math.hypot(x - p.x, y - p.y)
    if (d < bestD) {
      bestD = d
      best = p
    }
  }
  return best ? { townId: '', port: best, distance: bestD } : null
}

/**
 * 既有城镇 → 最近港口。id 走 townOf 的自有键查表，未知 id / 原型键
 * 一律回退 null —— 不凭 id 猜港口，坐标变了挂靠会跟着变。
 */
export function portForTown(townId: string): TownPortLink | null {
  const town = townOf(townId)
  if (!town) return null
  const link = nearestPortTo(town.x, town.y)
  return link ? { townId: town.id, port: link.port, distance: link.distance } : null
}

/** 城镇可搭的渡轮 = 它挂靠港口的全部航线；查不到城镇返回空。 */
export function ferriesForTown(townId: string): FerryRoute[] {
  const link = portForTown(townId)
  return link ? ferryRoutesFrom(link.port.id) : []
}

/**
 * 潮汐：12 小时一个周期，归一化水位 [-1,1]。时间来自外部（客户端时钟、
 * 世界时钟），非有限值回退平潮，绝不让 NaN 流进「能否靠岸」的判断。
 * ⚠ 周期与相位是 demo 自创；真实潮汐要查当地潮表。
 */
export const TIDE_CYCLE_MS = 12 * 60 * 60 * 1000

export interface CoastlineFiniteAuditInput {
  ports?: readonly Port[]
  tSamples?: readonly number[]
}

export interface CoastlineFiniteAudit {
  ok: boolean
  problems: string[]
}

/** 窄范围审计：只查有限 t 的确定性与港口贴岸，可注入假港口以自证。 */
export function auditCoastlineFinite(input: CoastlineFiniteAuditInput = {}): CoastlineFiniteAudit {
  const problems: string[] = []
  const ports = input.ports ?? PORTS
  const samples = input.tSamples ?? [0, 0.25, 0.5, 0.75, 1]
  for (const t of samples) {
    if (!Number.isFinite(t)) {
      problems.push('采样 t 非有限')
      continue
    }
    const a = coastPointAt(t)
    const b = coastPointAt(t)
    if (a.x !== b.x || a.y !== b.y || a.t !== b.t) problems.push(`采样 t=${t} 不确定`)
  }
  if (ports.length === 0) problems.push('港口表为空')
  for (const p of ports) {
    if (typeof p.id !== 'string' || p.id.length === 0) {
      problems.push('港口 id 非法')
      continue
    }
    if (!Number.isFinite(p.t)) {
      problems.push(`港口 ${p.id} 锚点 t 非法`)
      continue
    }
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      problems.push(`港口 ${p.id} 坐标非有限`)
      continue
    }
    // 两轴都要查：只比 y 时，港口沿 x 挪出几千像素仍会「贴岸」通过。
    const anchor = coastPointAt(p.t)
    if (Math.abs(p.x - anchor.x) > 1) problems.push(`港口 ${p.id} 横向漂离锚点`)
    if (Math.abs(p.y - anchor.y) > 200) problems.push(`港口 ${p.id} 漂离海岸`)
  }
  return { ok: problems.length === 0, problems }
}

export type TidePhase = '涨潮' | '落潮' | '高潮' | '低潮' | '平潮'

export interface Tide {
  level: number
  phase: TidePhase
}

export function tideAt(timeMs: number): Tide {
  if (!Number.isFinite(timeMs)) return { level: 0, phase: '平潮' }
  const u = (((timeMs % TIDE_CYCLE_MS) + TIDE_CYCLE_MS) % TIDE_CYCLE_MS) / TIDE_CYCLE_MS
  const level = Math.sin(2 * Math.PI * u)
  if (level >= 0.98) return { level, phase: '高潮' }
  if (level <= -0.98) return { level, phase: '低潮' }
  return { level, phase: Math.cos(2 * Math.PI * u) >= 0 ? '涨潮' : '落潮' }
}

/** 吃水够深才放行。坏时刻一律不通航 —— 宁可等一拍，也不让船搁浅。 */
export function isFerryNavigable(route: FerryRoute, timeMs: number): boolean {
  if (!Number.isFinite(timeMs) || !Number.isFinite(route?.minTide)) return false
  return tideAt(timeMs).level >= route.minTide
}

/** 港口路牌：名字 + 所属域 + 吃水，供地图悬浮与港口面板复用。 */
export function portSign(port: Port): string {
  return `${port.name} · ${port.province} · 潮深${port.depth}尺`
}

/** 船票：两端港口名 + 航时 + 票价，坏引用退回 id 而不是空串。 */
export function ferryTicketText(route: FerryRoute): string {
  const from = portOf(route.from)?.name ?? route.from
  const to = portOf(route.to)?.name ?? route.to
  return `${from} → ${to} · ${route.minutes}刻 · ${route.fare}五铢`
}

/** 图例：港口 / 航线 / 潮汐三类，返回新数组，调用方改动不污染常量。 */
export function coastLegend(): { key: string; label: string; color: number }[] {
  return [
    { key: 'port', label: '港口', color: 0xd8b25a },
    { key: 'ferry', label: '渡轮航线', color: 0x4a9fd8 },
    { key: 'tide', label: '潮汐带', color: 0x2f6f9e },
  ]
}
