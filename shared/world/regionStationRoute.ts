/**
 * 分区驿站串联路线 —— 把一带内的驿站按「贪心最近邻」排成一条顺路的线。
 *
 * 为什么要做：一带常有好几座驿站，玩家按名字逐个跑容易绕路。这里给一个确定的顺序：
 * 起点取离本带驿站质心最近的一座，之后每一步走向剩余驿站里最近的那一座。
 * 驿站坐标、分带都从静态表现算，不进协议、不进存档。
 *
 * ⚠ 「贪心最近邻」只是 demo 口径，不是最优路线；段长按整数像素取整。
 */
import { WAYSTATIONS, type Waystation } from '../waystation'
import { regionAt, regionOf } from './regions'

export interface RegionStationRoute {
  regionId: string
  /** 依次经过的驿站 id，每座恰好一次 */
  order: string[]
  /** 相邻两站直线距离（px，取整），长度 = order.length - 1 */
  legs: number[]
  /** 各段之和 */
  total: number
}

/** 离 (x, y) 最近的下标；并列取靠前者 */
function nearestIndex(list: readonly Waystation[], x: number, y: number): number {
  let best = 0
  let bestD = Infinity
  for (let i = 0; i < list.length; i++) {
    const d = Math.hypot(list[i].x - x, list[i].y - y)
    if (d < bestD) { bestD = d; best = i }
  }
  return best
}

/** 路线只取决于分区 id（驿站坐标是静态表），按分区算一次；对外每次给一份新拷贝 */
const ROUTE_CACHE = new Map<string, RegionStationRoute>()

/** 未知 / 非字符串分区返回 null；已知但无驿站的带返回空路线 */
export function regionStationRoute(regionId: unknown): RegionStationRoute | null {
  if (typeof regionId !== 'string') return null
  const r = regionOf(regionId)
  if (!r) return null
  let route = ROUTE_CACHE.get(r.id)
  if (!route) {
    route = computeRoute(r.id)
    ROUTE_CACHE.set(r.id, route)
  }
  return { regionId: route.regionId, order: [...route.order], legs: [...route.legs], total: route.total }
}

function computeRoute(regionId: string): RegionStationRoute {
  const left = WAYSTATIONS.filter((w) => regionAt(w.x, w.y)?.id === regionId)
  const picked: Waystation[] = []
  if (left.length > 0) {
    const cx = left.reduce((a, w) => a + w.x, 0) / left.length
    const cy = left.reduce((a, w) => a + w.y, 0) / left.length
    picked.push(...left.splice(nearestIndex(left, cx, cy), 1))
    while (left.length > 0) {
      const last = picked[picked.length - 1]
      picked.push(...left.splice(nearestIndex(left, last.x, last.y), 1))
    }
  }

  const legs: number[] = []
  for (let i = 1; i < picked.length; i++) {
    const a = picked[i - 1]
    const b = picked[i]
    legs.push(Math.round(Math.hypot(b.x - a.x, b.y - a.y)))
  }
  return {
    regionId,
    order: picked.map((w) => w.id),
    legs,
    total: legs.reduce((s, x) => s + x, 0),
  }
}
