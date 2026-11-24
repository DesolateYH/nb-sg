/**
 * 九域关隘路网 —— 把「域与域之间不可穿行、只能过关隘」变成一张能算最短路的图。
 *
 * 为什么要做：大世界是 3×3 的九域格栅，邻域之间被边界隔开，玩家真正关心的问题
 * 从「直线距离多远」变成「要走哪几道关、多少过路费、哪道关还没开」。这张图把每一道
 * 关隘的过路费 / 容量 / 开启时刻读成边权与通行条件，用 Dijkstra 给出一条确定的、
 * 全局最优的过关路线：关没开或容量用满时自动绕行，而不是让玩家对着地图猜。
 *
 * 全部是纯数据派生：节点 id 是本模块内的字符串类型（不依赖 provinces.ts，避免跨包
 * 耦合），数据 demo 自创，不进协议、不进存档、不新增 MobType/ItemId/WaystationId。
 */
import { CENTER_X, CENTER_Y, MAP_H, MAP_W } from '../constants'
import { waystationOf } from '../waystation'
import { nearestTown, type Town } from './towns'
import { regionAt, type RegionId } from './regions'

/** 九域节点。3×3 格栅：北漠|天穹|东莱 / 西陲|中州|东海 / 火山|幽墟|南疆 */
export type GateNode =
  | 'beimo' | 'tianqiong' | 'donglai'
  | 'xichui' | 'zhongzhou' | 'donghai'
  | 'huoshan' | 'youxu' | 'nanjiang'

/** 十二道关隘：格栅里每一对相邻域恰好一道（横向 6 + 纵向 6） */
export type GateId =
  | 'g-beimo-tianqiong' | 'g-tianqiong-donglai'
  | 'g-xichui-zhongzhou' | 'g-zhongzhou-donghai'
  | 'g-huoshan-youxu' | 'g-youxu-nanjiang'
  | 'g-beimo-xichui' | 'g-xichui-huoshan'
  | 'g-tianqiong-zhongzhou' | 'g-zhongzhou-youxu'
  | 'g-donglai-donghai' | 'g-donghai-nanjiang'

export interface Gate {
  id: GateId
  /** 关隘名。demo 自创 */
  name: string
  from: GateNode
  to: GateNode
  /** 过路费（五铢），同时是 Dijkstra 的边权 */
  toll: number
  /** 一批商队能通过的上限；已用量达到上限即视为拥堵不可走 */
  capacity: number
  /** 开启时刻（刻）；now 小于它时这道关视为关闭 */
  openAt: number
}

/** 图的遍历顺序。固定顺序 + 只在严格更小时改写，保证最短路确定可复现 */
export const GATE_NODES: readonly GateNode[] = [
  'beimo', 'tianqiong', 'donglai',
  'xichui', 'zhongzhou', 'donghai',
  'huoshan', 'youxu', 'nanjiang',
]

/**
 * 十二道关隘。toll / capacity / openAt 全是 demo 自创的平衡值；
 * 天中关故意要等到第 100 刻才开，东海关延迟到第 20 刻，用来演示「关闭时绕行」。
 */
export const GATES: readonly Gate[] = [
  { id: 'g-beimo-tianqiong', name: '北陉关', from: 'beimo', to: 'tianqiong', toll: 40, capacity: 6, openAt: 0 },
  { id: 'g-tianqiong-donglai', name: '东穹关', from: 'tianqiong', to: 'donglai', toll: 45, capacity: 4, openAt: 0 },
  { id: 'g-xichui-zhongzhou', name: '西陲关', from: 'xichui', to: 'zhongzhou', toll: 30, capacity: 8, openAt: 0 },
  { id: 'g-zhongzhou-donghai', name: '东海关', from: 'zhongzhou', to: 'donghai', toll: 35, capacity: 3, openAt: 20 },
  { id: 'g-huoshan-youxu', name: '炎幽关', from: 'huoshan', to: 'youxu', toll: 25, capacity: 5, openAt: 0 },
  { id: 'g-youxu-nanjiang', name: '幽南关', from: 'youxu', to: 'nanjiang', toll: 30, capacity: 4, openAt: 0 },
  { id: 'g-beimo-xichui', name: '漠西关', from: 'beimo', to: 'xichui', toll: 50, capacity: 5, openAt: 0 },
  { id: 'g-xichui-huoshan', name: '陲炎关', from: 'xichui', to: 'huoshan', toll: 40, capacity: 6, openAt: 0 },
  { id: 'g-tianqiong-zhongzhou', name: '天中关', from: 'tianqiong', to: 'zhongzhou', toll: 30, capacity: 8, openAt: 100 },
  { id: 'g-zhongzhou-youxu', name: '中幽关', from: 'zhongzhou', to: 'youxu', toll: 30, capacity: 7, openAt: 0 },
  { id: 'g-donglai-donghai', name: '莱海关', from: 'donglai', to: 'donghai', toll: 55, capacity: 2, openAt: 0 },
  { id: 'g-donghai-nanjiang', name: '海南关', from: 'donghai', to: 'nanjiang', toll: 35, capacity: 4, openAt: 0 },
]

const NODE_SET = new Set<string>(GATE_NODES)
const GATE_BY_ID = new Map<string, Gate>(GATES.map((g) => [g.id, g]))
const GATE_BY_PAIR = new Map<string, Gate>(
  GATES.flatMap((g) => [
    [`${g.from}|${g.to}`, g] as const,
    [`${g.to}|${g.from}`, g] as const,
  ]),
)

/** id 是不受信任的输入（存档 / 消息），先按真值收窄再查表；原型链键查不到 */
export function isGateNode(v: unknown): v is GateNode {
  return typeof v === 'string' && NODE_SET.has(v)
}

export function isGateId(v: unknown): v is GateId {
  return typeof v === 'string' && GATE_BY_ID.has(v)
}

export function gateOf(id: unknown): Gate | null {
  return isGateId(id) ? GATE_BY_ID.get(id)! : null
}

/** 相邻两域之间的关隘（无向）；两域不相邻或 id 非法返回 null */
export function gateBetween(a: unknown, b: unknown): Gate | null {
  if (!isGateNode(a) || !isGateNode(b) || a === b) return null
  return GATE_BY_PAIR.get(`${a}|${b}`) ?? null
}

/** 一座域直连的关隘列表，顺序与 GATES 一致（确定） */
export function adjacentGates(node: unknown): Gate[] {
  if (!isGateNode(node)) return []
  return GATES.filter((g) => g.from === node || g.to === node)
}

export interface RouteOptions {
  /** 当前时刻；缺省 / 非有限视为无穷（所有关隘已开） */
  now?: number
  /** 各关隘已用容量；缺省为空（全空） */
  used?: Readonly<Partial<Record<GateId, number>>>
}

export interface GateRoute {
  /** 经过的域序列，含首尾 */
  nodes: GateNode[]
  /** 依次穿过的关隘 id */
  gates: GateId[]
  /** 过路费合计 */
  toll: number
  /** 关隘数（= gates.length = nodes.length-1） */
  hops: number
}

/** 这道关此刻能否通行：已开启、且已用量没吃满容量 */
export function gateUsable(gate: Gate, options: RouteOptions = {}): boolean {
  // options / used 来自外部（脚本、坏存档），可能是 null 或标量；先收成空对象再读，
  // 否则 `null.now` 直接抛 TypeError，把「算一条路」变成一次崩溃。
  const o: RouteOptions = options && typeof options === 'object' ? options : {}
  // 缺省 / NaN / ±Infinity 的 now 一律当作「已到遥远未来」：所有按时刻开启的关都已开。
  const now = typeof o.now === 'number' && Number.isFinite(o.now) ? o.now : Infinity
  if (gate.openAt > now) return false
  const used = o.used
  // 只读自己的属性：used 若来自 Object.create(proto)，继承来的同名键会把一道空关
  // 误判成满员而封死，凭空改变最短路。
  const hasOwn = used && typeof used === 'object'
    && Object.prototype.hasOwnProperty.call(used, gate.id)
  const usedN = hasOwn ? used![gate.id] : 0
  return (typeof usedN === 'number' && Number.isFinite(usedN) ? usedN : 0) < gate.capacity
}

/**
 * 从 from 到 to 的最低过路费路线。Dijkstra，边权是过路费；
 * 固定 GATE_NODES / GATES 遍历序 + 只在严格更小时改写，平手规则确定。
 * 关隘关闭或容量用满时那一条边不可用，自然产生绕行。
 *
 * 同域返回零跳路线；坏 id / 不可达返回 null，绝不返回半截路线。
 */
export function shortestGateRoute(
  from: unknown, to: unknown, options: RouteOptions = {},
): GateRoute | null {
  if (!isGateNode(from) || !isGateNode(to)) return null
  if (from === to) return { nodes: [from], gates: [], toll: 0, hops: 0 }

  const dist = new Map<GateNode, number>([[from, 0]])
  const prevGate = new Map<GateNode, GateId>()
  const done = new Set<GateNode>()

  for (let step = 0; step < GATE_NODES.length; step++) {
    // 取未定稿的、距离最小的点；平手按 GATE_NODES 顺序（先遇到的更小）
    let u: GateNode | null = null
    let bestD = Infinity
    for (const n of GATE_NODES) {
      if (done.has(n)) continue
      const d = dist.get(n)
      if (d === undefined || d > bestD) continue
      bestD = d
      u = n
    }
    if (u === null) break
    if (u === to) break
    done.add(u)

    for (const g of GATES) {
      if (!gateUsable(g, options)) continue
      const v = g.from === u ? g.to : g.to === u ? g.from : null
      if (v === null || done.has(v)) continue
      const nd = bestD + g.toll
      if (!Number.isFinite(nd)) continue
      const old = dist.get(v)
      if (old === undefined || nd < old) {
        dist.set(v, nd)
        prevGate.set(v, g.id)
      }
    }
  }

  if (!dist.has(to)) return null
  const gates: GateId[] = []
  const nodes: GateNode[] = [to]
  let cur: GateNode = to
  while (cur !== from) {
    const gid = prevGate.get(cur)
    if (!gid) return null
    gates.push(gid)
    const g = GATE_BY_ID.get(gid)!
    cur = g.from === cur ? g.to : g.from
    nodes.push(cur)
  }
  gates.reverse()
  nodes.reverse()
  return { nodes, gates, toll: dist.get(to)!, hops: gates.length }
}

/**
 * 九域在旧地图坐标系里的格栅格。每域一块 9600²，中州居中 (col=1,row=1)，
 * 所以域中心 = (CENTER_X + (col-1)*MAP_W, CENTER_Y + (row-1)*MAP_H)。
 * 这是坐标系层面的扩展：不依赖其他 lane 的 worldBounds/provinces，也不改旧地图。
 */
const PROVINCE_CELL: Record<GateNode, { col: number; row: number }> = {
  beimo: { col: 0, row: 0 }, tianqiong: { col: 1, row: 0 }, donglai: { col: 2, row: 0 },
  xichui: { col: 0, row: 1 }, zhongzhou: { col: 1, row: 1 }, donghai: { col: 2, row: 1 },
  huoshan: { col: 0, row: 2 }, youxu: { col: 1, row: 2 }, nanjiang: { col: 2, row: 2 },
}

/** 关隘锚点 = 相邻两域中心的中点。中州四邻刚好落在旧地图的四条边上 */
export function gateAnchor(gateId: unknown): { x: number; y: number } | null {
  const g = gateOf(gateId)
  if (!g) return null
  const a = PROVINCE_CELL[g.from]
  const b = PROVINCE_CELL[g.to]
  return {
    x: CENTER_X + ((a.col + b.col) / 2 - 1) * MAP_W,
    y: CENTER_Y + ((a.row + b.row) / 2 - 1) * MAP_H,
  }
}

export interface GateApproach {
  gate: GateId
  anchor: { x: number; y: number }
  /** 离锚点最近的既有城镇（TOWNS 里的真对象，不另造表） */
  town: Town
  /** 锚点到该镇的距离 */
  dist: number
  /** 该镇对应驿站的既有车费 */
  fee: number
}

/**
 * 从旧地图一侧到这道关的接驳点：复用 nearestTown / waystationOf 的既有数据，
 * 城镇表或车费表改一处，这里自动跟着变。坏 id 返回 null。
 */
export function gateApproach(gateId: unknown): GateApproach | null {
  const g = gateOf(gateId)
  const anchor = gateAnchor(gateId)
  if (!g || !anchor) return null
  const town = nearestTown(anchor.x, anchor.y)
  if (!town) return null
  return {
    gate: g.id,
    anchor,
    town,
    dist: Math.hypot(anchor.x - town.x, anchor.y - town.y),
    fee: waystationOf(town.id)?.fee ?? 0,
  }
}

/** 关隘锚点所在带：复用 regionAt（唯一几何判定）。锚点在旧地图外则无带 */
export function gateBand(gateId: unknown): RegionId | null {
  const anchor = gateAnchor(gateId)
  return anchor ? regionAt(anchor.x, anchor.y)?.id ?? null : null
}

/** 九域的展示名。demo 自创，只用于文案；几何与查询一律用 GateNode id */
export const GATE_NODE_NAMES: Readonly<Record<GateNode, string>> = {
  beimo: '北漠', tianqiong: '天穹', donglai: '东莱',
  xichui: '西陲', zhongzhou: '中州', donghai: '东海',
  huoshan: '火山', youxu: '幽墟', nanjiang: '南疆',
}

/** 域的展示名；未知 id / 原型键给空串，不抛错 */
export function gateNodeName(id: unknown): string {
  return isGateNode(id) ? GATE_NODE_NAMES[id] : ''
}

/** 路线的一句话文案：逐关列名 + 总过路费 + 关数。空路线 / 无路可走各有明确说法 */
export function gateRouteText(route: GateRoute | null): string {
  if (!route) return '无路可走'
  if (route.hops === 0) return `已在${gateNodeName(route.nodes[0])}`
  const names = route.gates.map((id) => gateOf(id)?.name ?? '').join(' → ')
  return `${names} · ${route.toll} 五铢 · ${route.hops} 关`
}

export interface GateLegendRow {
  id: GateId
  name: string
  from: string
  to: string
  toll: number
  capacity: number
  openAt: number
  text: string
  /** 给定 now 时刻这道关是否已开启 */
  open: boolean
}

/**
 * 地图图例的一行一行数据。费用 / 容量 / 开启时刻都直接取自 GATES，
 * 文案不另抄一份常量；缺省 now 视为遥远未来（全开），坏 now 同样回退。
 */
export function gateLegendRows(now?: number): GateLegendRow[] {
  const t = typeof now === 'number' && Number.isFinite(now) ? now : Infinity
  return GATES.map((g) => ({
    id: g.id,
    name: g.name,
    from: gateNodeName(g.from),
    to: gateNodeName(g.to),
    toll: g.toll,
    capacity: g.capacity,
    openAt: g.openAt,
    text: `${g.name} · ${g.toll} 五铢 · ${g.capacity} 队 · ${g.openAt <= 0 ? '常开' : `第${g.openAt}刻开`}`,
    open: g.openAt <= t,
  }))
}

/** 一串关隘的过路费合计。未知 id 计 0；坏输入回退 0，绝不产 NaN */
export function routeToll(gates: unknown): number {
  if (!Array.isArray(gates)) return 0
  let sum = 0
  for (const id of gates) {
    const g = gateOf(id)
    if (g) sum += g.toll
  }
  return sum
}

/** 一串关隘的跳数。坏输入回退 0 */
export function routeHops(gates: unknown): number {
  return Array.isArray(gates) ? gates.length : 0
}

/** 数据体检：对任意一批关隘数据报出所有问题，空数组表示干净 */
export function auditGateData(data: readonly Gate[]): string[] {
  const problems: string[] = []
  if (!Array.isArray(data)) return ['关隘表不是数组']
  const pairs = new Map<string, number>()
  for (const g of data) {
    if (!g || typeof g !== 'object') { problems.push('关隘不是对象'); continue }
    if (!isGateId(g.id)) problems.push(`id ${String(g.id)} 非法`)
    if (!isGateNode(g.from) || !isGateNode(g.to) || g.from === g.to) {
      problems.push(`端点 ${String(g.from)}|${String(g.to)} 非法`)
    }
    if (typeof g.toll !== 'number' || !Number.isFinite(g.toll) || g.toll <= 0) {
      problems.push(`${g.id} toll 非法`)
    }
    if (typeof g.capacity !== 'number' || !Number.isFinite(g.capacity) || g.capacity <= 0) {
      problems.push(`${g.id} capacity 非法`)
    }
    if (typeof g.openAt !== 'number' || !Number.isFinite(g.openAt)) {
      problems.push(`${g.id} openAt 非法`)
    }
    if (isGateNode(g.from) && isGateNode(g.to)) {
      const key = [g.from, g.to].sort().join('|')
      pairs.set(key, (pairs.get(key) ?? 0) + 1)
    }
  }
  for (const [key, n] of pairs) if (n > 1) problems.push(`重复边 ${key}`)
  return problems
}

export interface GateAudit {
  nodes: number
  gates: number
  connected: boolean
  isolated: GateNode[]
  duplicatePairs: string[]
  badGates: GateId[]
  frozen: boolean
  deterministic: boolean
}

/**
 * 整图不变量审计：连通性、孤立域、重复边、坏数据、确定性、导出表冻结。
 * 供 falsifier / 上线前体检用，纯读取不写状态。
 */
export function auditGateNetwork(): GateAudit {
  const problems = auditGateData(GATES)
  const seen = new Set<GateNode>([GATE_NODES[0]])
  const q: GateNode[] = [GATE_NODES[0]]
  for (let h = 0; h < q.length; h++) {
    for (const g of GATES) {
      const u = q[h]
      const v = g.from === u ? g.to : g.to === u ? g.from : null
      if (v !== null && !seen.has(v)) { seen.add(v); q.push(v) }
    }
  }
  const isolated = GATE_NODES.filter((n) => !seen.has(n))
  // 同一批输入算两次，逐字相等才算确定
  let deterministic = true
  for (const from of GATE_NODES) {
    for (const to of GATE_NODES) {
      if (JSON.stringify(shortestGateRoute(from, to))
        !== JSON.stringify(shortestGateRoute(from, to))) {
        deterministic = false
      }
    }
  }
  return {
    nodes: GATE_NODES.length,
    gates: GATES.length,
    connected: isolated.length === 0,
    isolated,
    duplicatePairs: problems.filter((p) => p.startsWith('重复边')).map((p) => p.slice(4)),
    badGates: GATES.filter((g) => auditGateData([g]).length > 0).map((g) => g.id),
    frozen: Object.isFrozen(GATES) && GATES.every((g) => Object.isFrozen(g)),
    deterministic,
  }
}

// 导出表冻结：路网是全局常量，外部误改一条 toll 会让所有算路结果悄悄漂移。
for (const g of GATES) Object.freeze(g)
Object.freeze(GATES)
Object.freeze(GATE_NODES)
Object.freeze(GATE_NODE_NAMES)
