/**
 * 交通层 —— 把九座驿站之间的「路」变成可计算的纯数据。
 *
 * 图放大到 9600×9600 之后，横穿全图要 44 秒。驿站解决了「出去」，但
 * 「哪座驿站连着哪座、这一趟会经过几带、徒步要多久」这些问题的答案
 * 此前只存在于玩家脑子里。这个模块从既有的 WAYSTATIONS 坐标里把这些
 * 关系**现算**出来，不另开一份坐标表，也不进协议 / 存档。
 *
 * 和 shared/waystation.ts、shared/pathfind.ts 同一条规矩：**不引用任何
 * 环境 API**，两端调用同一份。所有几何都是 demo 自创的平衡值，官方从不
 * 公布驿站之间的道路数据，逐条在注释里标明。
 */

import { WAYSTATIONS, waystationOf, isWaystationId, nearestUnvisitedWaystation, type Waystation, type WaystationId } from './waystation'
import { CLASSES } from './classes'
import type { ClassId } from './types'
import { ringAt, type Terrain } from './map'

/** 路网里的一条边（两座驿站之间的一段路）。dist 是世界坐标里的直线距离 */
export interface TravelEdge {
  a: WaystationId
  b: WaystationId
  dist: number
}

/**
 * 两座驿站之间的直线距离。**非有限坐标一律返回 0** —— 静态表里不会有坏坐标，
 * 但坏快照 / 未来可能的数据源不该让距离变成 NaN 进而污染整张路网。
 */
export function stationDistance(a: Waystation, b: Waystation): number {
  if (!a || !b || !Number.isFinite(a.x) || !Number.isFinite(a.y)
    || !Number.isFinite(b.x) || !Number.isFinite(b.y)) return 0
  const d = Math.hypot(a.x - b.x, a.y - b.y)
  return Number.isFinite(d) ? d : 0
}

/**
 * 给定一串驿站 id，把它们首尾相连的总路程现算出来。**未知 id 跳过** ——
 * 坏快照 / 手输的路线可能带进认不出的 id，一句 waystationOf(id)! 会抛，
 * 而跳过它只是少算一段，比整条崩掉好。相邻两个 id 相同则该段为 0。
 *
 * 距离用 stationDistance（非有限坐标返回 0），所以结果恒为有限数。
 * 这是 demo 自创的直线近似，不是真实寻路路程。
 */
export function pathLength(ids: readonly string[]): number {
  if (!Array.isArray(ids)) return 0
  let total = 0
  let prev: Waystation | null = null
  for (const id of ids) {
    if (typeof id !== 'string') continue
    const w = waystationOf(id)
    if (!w) continue
    if (prev) total += stationDistance(prev, w)
    prev = w
  }
  return Number.isFinite(total) ? total : 0
}

/**
 * 八个方位，顺序与 shared/domain/targetSpots.ts 的 bearingFromVillage 完全一致：
 * 下标 = round(atan2(dy, dx)/(PI/4))，世界 y 向下为南，所以 dy 为负是北。
 * 这里按「从 from 指向 to」算，不是按中心村 —— 导航引导（下一座驿站、商队
 * 往哪开）需要的是相对玩家当前位置的方位，不是相对村子的固定方位。
 */
const BEARING_DIRS = ['正东', '东南', '正南', '西南', '正西', '西北', '正北', '东北'] as const

/**
 * 从 (fromX,fromY) 指向 (toX,toY) 的八方位文案。原地（位移 0）或非有限坐标
 * 返回空串 —— 「方位」在那种输入下没有意义，退化成空让调用方决定要不要显示。
 * 与 bearingFromVillage 同口径（同一套 atan2 整数化），只是原点不同。
 */
export function bearingLabel(
  fromX: number, fromY: number, toX: number, toY: number,
): string {
  if (!Number.isFinite(fromX) || !Number.isFinite(fromY)
    || !Number.isFinite(toX) || !Number.isFinite(toY)) return ''
  const dx = toX - fromX
  const dy = toY - fromY
  if (dx === 0 && dy === 0) return ''
  const i = Math.round(Math.atan2(dy, dx) / (Math.PI / 4))
  return BEARING_DIRS[((i % 8) + 8) % 8]
}

/**
 * 商队沿某条路网边走到参数 t 时的位置（世界坐标）。**直线插值的 demo 近似** ——
 * 真实道路会绕障碍，但商队只是地图上的引导标记，直线足够表达「它在这条路上」
 * 且两端恰好是驿站坐标（改 WAYSTATIONS 自动跟着变）。
 *
 * t 夹在 0..1：0 是 a 端、1 是 b 端、0.5 是中点。非有限 t 退化成 0（停在 a）。
 * 认不出边 / 两端驿站返回 null，让调用方决定画不画 —— 坏数据不该静默产出一个
 * 落在 (0,0) 的假商队。
 */
export function caravanRouteAt(
  edge: TravelEdge | null | undefined, t: number,
): { x: number; y: number } | null {
  if (!edge || typeof edge !== 'object') return null
  const a = waystationOf(edge.a)
  const b = waystationOf(edge.b)
  if (!a || !b) return null
  const u = Number.isFinite(t) ? Math.max(0, Math.min(1, t)) : 0
  return {
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
  }
}

/**
 * 按系数把 RGB 颜色压暗（k<1）或提亮（k>1）。与 client/render/light.ts 的
 * shade 同式，但**不 import 它** —— shared 不能反向依赖 client。逐通道夹位，
 * 非有限系数按恒等处理（不知道压多少时不改色，比发黑安全）。
 */
function shadeColor(c: number, k: number): number {
  const kk = Number.isFinite(k) ? k : 1
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 0xff) * kk)))
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 0xff) * kk)))
  const b = Math.min(255, Math.max(0, Math.round((c & 0xff) * kk)))
  return (r << 16) | (g << 8) | b
}

/** 一套坐骑外观。全部从职业主色派生，不加载任何素材（腾讯原始美术有版权） */
export interface MountAppearance {
  /** 坐骑身体主色 = 职业 tint */
  body: number
  /** 鞍鞯色（比主色暗） */
  saddle: number
  /** 鬃毛色（比主色亮） */
  mane: number
  /** 称呼，带职业名，骑乘提示能说清是谁在骑 */
  label: string
}

/**
 * 骑乘外观描述符（纯客户端表现，不涉及服务端状态或移速）。
 *
 * 坐骑的颜色**全部从职业主色 tint 现算**：这样六个职业六套外观自动跟职业走，
 * 不另开一张色表（改了 CLASSES 的 tint，坐骑跟着变），也符合「美术不加载素材、
 * 全用 Graphics 画」的既有约束。鞍鞯压暗、鬃毛提亮，三层色拉出一点立体感。
 * 未知 id 返回 null —— 原型链键（'__proto__'）在 CLASSES 上是真值，用
 * hasOwnProperty 收窄，别把它当成职业。真坐骑实体见 DEFERRED.md。
 */
export function mountAppearance(cls: ClassId | string): MountAppearance | null {
  if (typeof cls !== 'string' || !Object.prototype.hasOwnProperty.call(CLASSES, cls)) return null
  const def = CLASSES[cls as ClassId]
  const body = def.tint
  return {
    body,
    saddle: shadeColor(body, 0.6),
    mane: shadeColor(body, 1.25),
    label: `${def.name}的坐骑`,
  }
}

/**
 * 驿站之间的路网（最小生成树式连边）。
 *
 * 用 Prim：从中心村出发，每步把「离已连通集合最近的那座未连通驿站」连进来。
 * 选它的理由不是「真实道路长这样」（官方没有道路数据），而是：
 *   - n−1 条边、无环、连通 —— 一张刚好够用的骨架，不会满屏都是线；
 *   - 全用已有坐标现算，改 WAYSTATIONS 或地图尺寸时路网自动跟着变；
 *   - 结果确定（并列时取 WAYSTATIONS 里靠前的那座），两端各算各的必然同值。
 *
 * 距离是 demo 自创的「直线近似」，不代表真实寻路路程（障碍会绕），
 * 只用于「哪一趟更远」这类相对比较。
 */
/**
 * 车费归到哪一档（驿站传送页按档编排顺序用）。车费三档来自
 * shared/waystation.ts 的 FEE_CREEK=30 / FEE_RUINS=60，这里按同一组阈值
 * 分：0 是中心村免费，正数里 30 一档溪谷、60 一档古迹，更远归乱石岗。
 * 负数 / 非有限 / 非数一律退化成免费档 —— 坏存档里的车费不该产乱码。
 */
export function feeBandLabel(fee: number): string {
  if (!Number.isFinite(fee) || fee <= 0) return '免费'
  if (fee < 60) return '溪谷'
  return '古迹'
}

/**
 * 路网上 from -> to 的一条最短路（BFS，按路网边数最少）。返回驿站 id 序列，
 * 含首尾；同源同终点返回单点；任一端认不出返回空数组。
 *
 * 路网是一棵树（travelEdges 的 MST），所以两点之间恰好只有一条简单路径，
 * BFS 的「最短」与「唯一」在这里是一回事 —— 结果两端各算各的必然同值，
 * 不进协议（路径可由 WAYSTATIONS 现算）。
 */
export function routeBetween(from: string, to: string): WaystationId[] {
  if (!isWaystationId(from) || !isWaystationId(to)) return []
  if (from === to) return [from]
  const adj = new Map<WaystationId, WaystationId[]>()
  for (const e of travelEdges()) {
    if (!adj.has(e.a)) adj.set(e.a, [])
    if (!adj.has(e.b)) adj.set(e.b, [])
    adj.get(e.a)!.push(e.b)
    adj.get(e.b)!.push(e.a)
  }
  const prev = new Map<WaystationId, WaystationId>()
  const seen = new Set<WaystationId>([from])
  const q: WaystationId[] = [from]
  for (let h = 0; h < q.length && !seen.has(to); h++) {
    for (const n of adj.get(q[h]) ?? []) {
      if (seen.has(n)) continue
      seen.add(n)
      prev.set(n, q[h])
      q.push(n)
    }
  }
  if (!seen.has(to)) return []
  const path: WaystationId[] = [to]
  while (path[0] !== from) {
    const p = prev.get(path[0])
    if (p === undefined) return []
    path.unshift(p)
  }
  return path
}

/**
 * 玩家当前位置「下一座该去踏勘的驿站」引导：复用 waystation 的
 * nearestUnvisitedWaystation 选站，再用本模块的 bearingLabel 给出相对玩家的
 * 方位、用直线距离给出 distance。三件事都是纯现算，不进协议/存档。
 *
 * 返回 null 表示没得可去（全踏勘过 / 坐标非有限），调用方据此决定不显示提示。
 * 这是给「走遍巴郡」那条成就用的下一步引导，方向是相对玩家、不是相对中心村 ——
 * 玩家站在古迹时，页首那座未必是他该去的。
 */
export function guideToUnvisited(
  px: number, py: number, visited: readonly string[],
): { id: WaystationId; name: string; distance: number; bearing: string } | null {
  const w = nearestUnvisitedWaystation(px, py, visited)
  if (!w) return null
  const distance = Math.hypot(px - w.x, py - w.y)
  return {
    id: w.id,
    name: w.name,
    distance: Number.isFinite(distance) ? distance : 0,
    bearing: bearingLabel(px, py, w.x, w.y),
  }
}

/**
 * 商队编队：路网上每条边跑一队商队，位置随 tick 在这条边上来回走。
 *
 * 纯客户端表现，服务端没有「商队」实体、也不进协议 —— 两端从同一个
 * world tick（快照里有）就能各算各的，位置必然一致。每队有稳定 id、
 * 当前位置、所在边、以及行进方向（+1 从 a 到 b，−1 反向）。
 *
 * 用三角波做「来回」：phase = (tick + 边的序号相位) 取模 2，折成 0..1..0。
 * 周期 2 秒（demo 自创，官方无商队数据），错开各边的相位让整张图看起来
 * 有若干队在不同段上移动，而不是齐步走。
 *
 * tick 非有限时按 0 处理，位置恒有限、恒在地图范围内。
 */
export interface CaravanUnit {
  id: string
  edge: TravelEdge
  x: number
  y: number
  /** +1 从 a 驶向 b，−1 反向（用于朝向表现） */
  dir: number
}

export function caravanFleet(tick: number): CaravanUnit[] {
  const t = Number.isFinite(tick) ? tick : 0
  const edges = travelEdges()
  return edges.map((edge, i) => {
    // 每队错开半个周期的相位；三角波让它在 a↔b 之间来回
    const phase = ((t + i * 0.37) % 2 + 2) % 2
    const u = phase <= 1 ? phase : 2 - phase
    const dir = phase <= 1 ? 1 : -1
    const pos = caravanRouteAt(edge, u)!
    return { id: `caravan-${edge.a}-${edge.b}`, edge, x: pos.x, y: pos.y, dir }
  })
}

/**
 * 骑乘状态的移速乘数（demo 自创幅度，官方无坐骑数值）。
 *
 * 真正的「骑乘」在本 demo 里是**纯客户端视觉 + 服务端已有的移速修正入口**：
 * 坐骑不改变实体类型、也不进协议 —— 骑乘加成就是往状态列表里注入一条
 * moveMul 状态（mag = 本乘数），服务端与客户端各自的 moveMulOf 已经会读它，
 * 所以两端位移天然一致。本函数只产出那个乘数，给「上马」的入口用。
 *
 * 取 1.35：比徒步快约三分之一 —— 横穿全图从 44 秒缩到约 33 秒，
 * 快到值得骑，又不至于把驿站与地图设计直接废掉。上限 2 的守门在调用方。
 * 新实体/新协议字段的「真坐骑」见 DEFERRED.md。
 */
export function mountSpeedMul(): number {
  return 1.35
}

/**
 * 路标文案：给某一座驿站写一句「站在哪、往哪走、多远、什么车费档」的引导。
 * 用相对玩家的方位（bearingLabel），不是相对中心村 —— 路标立在玩家眼前，
 * 说的是「从这儿往那座驿站怎么走」。全部从 WAYSTATIONS 与既有纯函数现算，
 * 不另存状态、不进协议。未知 id / 非有限坐标返回空串（坏快照不该显示乱码）。
 */
export function signpostText(id: string, px: number, py: number): string {
  if (!Number.isFinite(px) || !Number.isFinite(py)) return ''
  const w = waystationOf(id)
  if (!w) return ''
  const dist = Math.hypot(px - w.x, py - w.y)
  const d = Number.isFinite(dist) ? Math.round(dist) : 0
  if (d === 0) return `${w.name}　就在脚下`
  const bearing = bearingLabel(px, py, w.x, w.y)
  return `${w.name}　${bearing} ${d}　${feeBandLabel(w.fee)}`
}

/**
 * 一条路网边两端分别落在哪个地带（按 a→b 顺序）。商队押送的「跨了几带」
 * 直接由驿站坐标经 ringAt 现算 —— 地形边界改了（ringRadiusAt 的振幅）自动跟着变，
 * 不另抄一份「这条边跨哪」的表。认不出的边返回 null。
 */
export function caravanBandSpan(edge: TravelEdge | null | undefined): [Terrain, Terrain] | null {
  if (!edge || typeof edge !== 'object') return null
  const a = waystationOf(edge.a)
  const b = waystationOf(edge.b)
  if (!a || !b) return null
  return [ringAt(a.x, a.y), ringAt(b.x, b.y)]
}

/**
 * 踏勘进度：从 visited（存档里的外部输入）算出去过几座、总共几座、比例与
 * 一行文案。驿站页开头那行摘要和成就进度都能直接用。和 worldMap 的
 * visitedCount 同一判据：按 WAYSTATIONS 表里每座的 id 是否被 seen 命中，
 * 所以重复 id、未知 id（含原型链键）、非数组都收窄成字符串集合，不重复计数。
 */
export interface VisitedProgress {
  got: number
  all: number
  ratio: number
  text: string
}

export function visitedProgress(visited: readonly string[]): VisitedProgress {
  const seen = new Set(
    Array.isArray(visited) ? visited.filter((v): v is string => typeof v === 'string') : [],
  )
  const all = WAYSTATIONS.length
  const got = WAYSTATIONS.filter((w) => seen.has(w.id)).length
  const ratio = all > 0 ? Math.max(0, Math.min(1, got / all)) : 0
  return { got, all, ratio, text: `${got} / ${all}` }
}

/**
 * 沿一串驿站 id 的车费合计：每段目的地的车费之和（中心村免费）。
 * 用于「这一趟大概要花多少」的展示口径 —— 车费档来自 WAYSTATIONS 的 fee，
 * 未知 id 跳过、非数组返回 0，恒为有限非负整数。demo 自创的「沿途补给也要钱」
 * 口径，官方无此项数据，不进协议。
 */
export function routeFee(ids: readonly string[]): number {
  if (!Array.isArray(ids)) return 0
  let total = 0
  for (const id of ids) {
    if (typeof id !== 'string') continue
    const w = waystationOf(id)
    if (w) total += w.fee
  }
  return Number.isFinite(total) ? Math.max(0, Math.round(total)) : 0
}

/**
 * 骑乘拖尾点（纯客户端表现几何）：从脚下 (x,y) 出发，沿 facing 的**反方向**
 * 等距取 n 个点，给渲染层画坐骑身后那串速度线/尘点。facing 与玩家朝向同一语义
 * （弧度，世界坐标）。间距 10 世界 px 是 demo 自创的视觉值，官方无此数据。
 *
 * n<=1 返回 0/1 个点；非有限坐标退化成 0，非有限 facing 按 0（朝东）处理，
 * 恒不产 NaN。拖尾点不进协议、不进世界状态 —— 纯客户端每帧现算。
 */
export function mountTrailPoints(
  x: number, y: number, facing: number, n: number,
): { x: number; y: number }[] {
  const count = Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0
  if (count === 0) return []
  const px = Number.isFinite(x) ? x : 0
  const py = Number.isFinite(y) ? y : 0
  const a = Number.isFinite(facing) ? facing : 0
  // 拖尾在朝向的反方向：-cos/-sin。间距固定 10。
  const dx = -Math.cos(a) * 10
  const dy = -Math.sin(a) * 10
  const out: { x: number; y: number }[] = []
  for (let i = 0; i < count; i++) out.push({ x: px + dx * i, y: py + dy * i })
  return out
}

/**
 * 商队押送报酬估算（demo 自创，官方无押送玩法数据）：按路网边的直线距离
 * 折算成一笔五铢报酬，给「押这一趟值不值」的引导用。距离越远报酬越高，
 * 但夹一个上限（9999），异常大的 dist 不溢出、不产 NaN。
 *
 * 这是一条纯展示/平衡函数，不进协议、不真的发钱 —— 服务端没有押送实体（见
 * DEFERRED.md）。走的是已有的 dist（直线近似），合计口径与 caravanBandSpan
 * 的跨带相信息无关，保持简单可测。
 */
export function caravanEscortReward(edge: TravelEdge | null | undefined): number {
  if (!edge || typeof edge !== 'object') return 0
  if (!Number.isFinite(edge.dist) || edge.dist <= 0) return 0
  const a = waystationOf(edge.a)
  const b = waystationOf(edge.b)
  if (!a || !b) return 0
  const reward = Math.round(edge.dist / 5) // 每 5 世界px 一铢，demo 自创
  return Number.isFinite(reward) ? Math.max(0, Math.min(9999, reward)) : 0
}

/**
 * 徒步耗时估算：距离 / 速度（秒）。给「徒步 vs 骑乘 vs 传送」的引导比较用 ——
 * 横穿 9600 的图，剑侍 220px/s 正好约 44 秒（constants.ts 里那个数字由此而来）。
 *
 * 速度是调用方给的（职业常数 或 常数×骑乘乘数），这里不查 CLASSES —— 保持纯函数、
 * 只做除法。距离非正、速度非正或非有限返回 0，不产 Infinity/NaN。
 */
export function walkSeconds(distance: number, speed: number): number {
  if (!Number.isFinite(distance) || distance <= 0) return 0
  if (!Number.isFinite(speed) || speed <= 0) return 0
  const t = distance / speed
  return Number.isFinite(t) && t >= 0 ? t : 0
}

/**
 * 把九座驿站按所在的地带分组（bamboo/creek/ruins/scree），判据用 ringAt
 * 现算 —— 地形边界改了自动跟着变，不另抄一份「哪座在哪带」的表。
 * 这样驿站页可以按带编排、引导可以说「往溪谷那几座走」，两端各算各的同值。
 */
export function stationsInBand(): Record<Terrain, Waystation[]> {
  const out: Record<Terrain, Waystation[]> = { bamboo: [], creek: [], ruins: [], scree: [] }
  for (const w of WAYSTATIONS) out[ringAt(w.x, w.y)].push(w)
  return out
}

/**
 * 离 (x,y) 最近的驿站，连同直线距离。和 nearWaystation（只认交互范围内）
 * 不同，这个没有范围限制 —— 给「离你最近的是哪座驿站、多远」这类引导用。
 * 返回 id / name / 距离 / 驿站坐标；非有限坐标返回 null。
 * 从 WAYSTATIONS 现算，两端同值，不进协议。
 */
export function nearestStationWithDist(
  x: number, y: number,
): { id: WaystationId; name: string; distance: number; x: number; y: number } | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  let best: Waystation | null = null
  let bestD = Infinity
  for (const w of WAYSTATIONS) {
    const d = Math.hypot(x - w.x, y - w.y)
    if (!Number.isFinite(d) || d >= bestD) continue
    bestD = d
    best = w
  }
  if (!best) return null
  return { id: best.id, name: best.name, distance: bestD, x: best.x, y: best.y }
}

/**
 * 「去这座驿站：传送还是自己走」的引导摘要。把服务端发车要分的几道闸
 * （目的地认得出 / 踏勘过 / 钱够）与徒步耗时放到一起，给驿站页一句话用。
 * 不发起传送、不扣钱 —— 真发车仍在 server/net.ts handleTravel 判，这里只算
 * 并展示，两端各算各的必然同值。
 */
export interface TravelAdvice {
  fee: number
  walkSeconds: number
  canTeleport: boolean
  /** 钱不够时还差多少（够则 0） */
  wuzhuShort: number
}

export function travelAdvice(q: {
  dest: string
  visited: readonly string[]
  wuzhu: number
  dist: number
  speed: number
}): TravelAdvice | null {
  if (!q || typeof q !== 'object') return null
  const w = waystationOf(q.dest)
  if (!w) return null
  const seen = new Set(
    Array.isArray(q.visited) ? q.visited.filter((v): v is string => typeof v === 'string') : [],
  )
  const visitedDest = seen.has(w.id)
  const wuzhu = Number.isFinite(q.wuzhu) ? Math.max(0, q.wuzhu) : 0
  const wuzhuShort = Math.max(0, w.fee - wuzhu)
  return {
    fee: w.fee,
    walkSeconds: walkSeconds(q.dist, q.speed),
    canTeleport: visitedDest && wuzhuShort === 0,
    wuzhuShort,
  }
}

/**
 * 骑乘开关按钮的提示文案（纯客户端表现）：没骑时提示可以骑乘，骑着时提示
 * 可以下马。把移速加成也写进文案，让「值不值得骑」一眼可见。都是 demo 自创
 * 文案，不进协议、不改状态 —— 真正的骑乘态由调用方管，这里只给一句话。
 */
export function rideHintText(riding: boolean): string {
  const on = riding === true
  return on ? '下马（恢复常速）' : `骑乘（移速 +${Math.round((mountSpeedMul() - 1) * 100)}%）`
}

/**
 * 商队班次表：每条路网边一个班次，给出 id、往返周期（秒）与初始发车相位。
 * 和 caravanFleet 共用同一套「周期 2 秒、按边序号错开相位」的口径 ——
 * 班次表是可读的「时刻说明」，fleet 是「此刻位置」，两者从同一组常量现算，
 * 不会各写一份而漂移。纯展示，不进协议、无服务端实体。
 */
export interface CaravanLeg {
  id: string
  /** 往返一趟的秒数（demo 自创） */
  period: number
  /** 初始发车相位（秒），错开各边 */
  depart: number
}

export function caravanSchedule(): CaravanLeg[] {
  return travelEdges().map((e, i) => ({
    id: `caravan-${e.a}-${e.b}`,
    period: 2,
    depart: i * 0.37,
  }))
}


/**
 * 两座驿站的车费对比文案（纯展示）：报出两站名字与各自车费，并点明哪座更贵。
 * 驿站页做「去 A 还是 B」的比较时用。车费取自 waystationOf，不另存表；
 * 同源同站 / 认不出的 id 返回空串。
 */
export function feeCompareText(a: string, b: string): string {
  const wa = waystationOf(a)
  const wb = waystationOf(b)
  if (!wa || !wb || a === b) return ''
  if (wa.fee === wb.fee) return `${wa.name} 与 ${wb.name} 同价（${wa.fee} 五铢）`
  const dear = wa.fee > wb.fee ? wa : wb
  const cheap = wa.fee > wb.fee ? wb : wa
  return `${dear.name}（${dear.fee}）比 ${cheap.name}（${cheap.fee}）贵 ${dear.fee - cheap.fee} 五铢`
}


/**
 * 一条路网路径经过的驿站名字序列（from→to，含首尾）。给「这一趟经过哪几座」
 * 的文案用：在 routeBetween 的最短路 id 序列上逐个 waystationOf 取名。
 * 未知 id / 走不通返回空数组，纯展示、两端同算同值、不进协议。
 */
export function routeStations(from: string, to: string): string[] {
  return routeBetween(from, to)
    .map((id) => waystationOf(id)?.name ?? '')
    .filter((name) => name.length > 0)
}


/**
 * 罗盘八方位表（纯数据）：给 HUD 罗盘/方向盘用。angle 是角度（0=正东，
 * 每 45° 一档），dx/dy 是对应的单位方向向量（世界 y 向下为南，所以正北 dy<0）。
 * 标签顺序与 bearingLabel 的 BEARING_DIRS 完全一致，这样罗盘显示的方位字
 * 和路标/导航文案说的方位字是同一套，不会两套口径打架。
 */
export interface CompassDir {
  label: string
  angle: number
  dx: number
  dy: number
}

export function compassRose(): CompassDir[] {
  return BEARING_DIRS.map((label, i) => {
    const angle = i * 45
    const rad = (angle * Math.PI) / 180
    return { label, angle, dx: Math.cos(rad), dy: Math.sin(rad) }
  })
}


/**
 * 发车前的车费报价（纯函数）：给服务端 handleTravel 的钱够闸与客户端驿站页
 * 共用同一份口径 —— 车费取 waystationOf(dest).fee，canAfford = 五铢 ≥ 车费，
 * short 是差多少。这样两端对「够不够」的判断绝不会各写一份而漂移。
 *
 * 这只是报价，不扣钱、不发传送事件（真发车仍在 server/net.ts handleTravel）。
 * 未知目的地返回 null；五铢非数/负数按 0 处理，恒有限非负。
 */
export interface FeeQuote {
  fee: number
  canAfford: boolean
  short: number
}

export function travelFeeQuote(dest: string, wuzhu: number): FeeQuote | null {
  const w = waystationOf(dest)
  if (!w) return null
  const have = Number.isFinite(wuzhu) ? Math.max(0, wuzhu) : 0
  const short = Math.max(0, w.fee - have)
  return { fee: w.fee, canAfford: have >= w.fee, short }
}

export function travelEdges(): TravelEdge[] {
  const nodes = WAYSTATIONS
  if (nodes.length < 2) return []
  const inTree = new Set<number>([0])
  const edges: TravelEdge[] = []
  while (inTree.size < nodes.length) {
    let bestI = -1
    let bestJ = -1
    let bestD = Infinity
    for (const i of inTree) {
      for (let j = 0; j < nodes.length; j++) {
        if (inTree.has(j)) continue
        const d = stationDistance(nodes[i], nodes[j])
        // 严格小于：并列时保留先找到的那组 (i, j)，结果不依赖Map的迭代细节之外的东西
        if (d > 0 && d < bestD) {
          bestD = d
          bestI = i
          bestJ = j
        }
      }
    }
    if (bestJ < 0) break // 全是 0 距离的坏数据，连不出更多边
    edges.push({ a: nodes[bestI].id, b: nodes[bestJ].id, dist: bestD })
    inTree.add(bestJ)
  }
  return edges
}
