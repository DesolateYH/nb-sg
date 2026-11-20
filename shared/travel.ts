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

import { WAYSTATIONS, type Waystation, type WaystationId } from './waystation'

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
