/**
 * 传送路网 —— 把九座驿站之间的「路」变成可计算的纯数据，供小地图 / 图志画连线。
 *
 * 参照 MMO 的传送网络：节点是既有驿站，边用**最小生成树**从坐标现算 —— 不手写任何
 * 一条路，驿站坐标一改路网自动跟着变。MST 保证「恰好 n-1 条边、连通、无环」，
 * 这正是玩家对「路网」的直觉：没有多余的路，也没有走不到的驿站。
 *
 * 纯函数、不进协议、不进存档、不改驿站表；几何全是 demo 自创。
 */
import { WAYSTATIONS, waystationOf, type Waystation, type WaystationId } from '../waystation'
import { townOf, type Town } from './towns'

export interface TravelEdge {
  a: WaystationId
  b: WaystationId
  dist: number
}

/**
 * 传送车费：只由目的地的既有 fee 决定（中心村 0 / 溪谷 30 / 古迹 60），
 * 不另造一套档位表，避免和传送页那条真实扣费逻辑漂移。
 * 起点 / 终点 id 非法（未知 / 原型键 / 非字符串）回退 0。
 */
export function teleportCost(from: string, to: string): number {
  if (typeof from !== 'string' || typeof to !== 'string') return 0
  if (!waystationOf(from) || !waystationOf(to)) return 0
  return waystationOf(to)!.fee
}

/**
 * 可传送目的地：踏勘过的每一座驿站对应一座城镇。visited 是存档外部输入，
 * 只认真 id、去重；未知/重复 id 忽略，非数组按空处理。返回 TOWNS 里的真对象（同源）。
 */
export function reachableTowns(visited: readonly string[]): Town[] {
  if (!Array.isArray(visited)) return []
  const out: Town[] = []
  const seen = new Set<string>()
  for (const id of visited) {
    if (typeof id !== 'string' || seen.has(id)) continue
    if (!waystationOf(id)) continue
    seen.add(id)
    const t = townOf(id)
    if (t && !out.includes(t)) out.push(t)
  }
  return out
}

/**
 * 传送路径：沿 MST 路网从 from 走到 to 的驿站 id 序列（含首尾）。
 * 路网是一棵树，树上任意两点路径唯一；用广度优先找这条路径。
 * 坏 id / 非法输入返回空数组。
 */
export function teleportRoute(from: string, to: string): WaystationId[] {
  if (typeof from !== 'string' || typeof to !== 'string') return []
  if (!waystationOf(from) || !waystationOf(to)) return []
  if (from === to) return [from as WaystationId]
  // 建邻接表
  const adj = new Map<WaystationId, WaystationId[]>()
  for (const e of travelEdges()) {
    if (!adj.has(e.a)) adj.set(e.a, [])
    if (!adj.has(e.b)) adj.set(e.b, [])
    adj.get(e.a)!.push(e.b)
    adj.get(e.b)!.push(e.a)
  }
  // BFS，记录前驱以便回溯路径
  const prev = new Map<WaystationId, WaystationId>()
  const seen = new Set<WaystationId>([from as WaystationId])
  const q: WaystationId[] = [from as WaystationId]
  let found = false
  for (let h = 0; h < q.length && !found; h++) {
    for (const n of adj.get(q[h]) ?? []) {
      if (seen.has(n)) continue
      seen.add(n)
      prev.set(n, q[h])
      if (n === (to as WaystationId)) { found = true; break }
      q.push(n)
    }
  }
  if (!seen.has(to as WaystationId)) return []
  const path: WaystationId[] = [to as WaystationId]
  let cur = to as WaystationId
  while (cur !== (from as WaystationId)) {
    const p = prev.get(cur)
    if (!p) return []
    path.push(p)
    cur = p
  }
  return path.reverse()
}

/** 两站间的直线距离；坏输入回退 0，绝不产 NaN */
export function stationDistance(a: Waystation | null, b: Waystation | null): number {
  if (!a || !b) return 0
  if (!Number.isFinite(a.x) || !Number.isFinite(a.y)
    || !Number.isFinite(b.x) || !Number.isFinite(b.y)) return 0
  const d = Math.hypot(a.x - b.x, a.y - b.y)
  return Number.isFinite(d) ? d : 0
}

/**
 * Prim 最小生成树。每次挑「已在树里的点」到「不在树里的点」的最短边，
 * 结果与 WAYSTATIONS 的书写顺序无关（同长度边按 id 稳定打破平手，保证确定性）。
 */
export function travelEdges(): TravelEdge[] {
  const n = WAYSTATIONS.length
  if (n < 2) return []
  const inTree = new Set<number>([0])
  const edges: TravelEdge[] = []
  while (inTree.size < n) {
    let bestI = -1
    let bestJ = -1
    let bestD = Infinity
    let bestKey = ''
    for (const i of inTree) {
      for (let j = 0; j < n; j++) {
        if (inTree.has(j)) continue
        const d = stationDistance(WAYSTATIONS[i], WAYSTATIONS[j])
        if (d <= 0 || !Number.isFinite(d)) continue
        const key = `${WAYSTATIONS[i].id}|${WAYSTATIONS[j].id}`
        // 严格更小，或同距离按 key 字典序 —— 平手规则固定，输出确定
        if (d < bestD || (d === bestD && key < bestKey)) {
          bestD = d
          bestI = i
          bestJ = j
          bestKey = key
        }
      }
    }
    if (bestJ < 0) break // 剩余点全不可连（坏数据），停下而不是死循环
    edges.push({ a: WAYSTATIONS[bestI].id, b: WAYSTATIONS[bestJ].id, dist: bestD })
    inTree.add(bestJ)
  }
  return edges
}
