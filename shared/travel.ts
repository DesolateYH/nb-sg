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

import { WAYSTATIONS, waystationOf, type Waystation, type WaystationId } from './waystation'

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
