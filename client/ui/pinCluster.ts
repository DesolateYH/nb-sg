/**
 * 全屏地图上密集采集点的**聚合标记**：纯函数，不碰 Phaser。
 *
 * 为什么要：四十四处采集点散在图里，缩到一屏后有些挤在一起变成一坨，
 * 分不清有几处。按格子把它们归堆，一堆画一个标记并报数量，图上就洁净了；
 * 放大或点开时再看单处。这里只产聚合后的中心与计数，画法交给 worldMapView。
 *
 * 坐标非有限的点跳过（坏快照不传播 NaN）；cell 非正返回空。
 * demo 自创：聚合按格子算，官方地图没有这种聚合。
 */
export interface Cluster {
  x: number
  y: number
  count: number
}

export function clusterGatherNodes(
  nodes: readonly { x: number; y: number }[],
  cell: number,
): Cluster[] {
  if (!Array.isArray(nodes) || !Number.isFinite(cell) || cell <= 0) return []
  const buckets = new Map<string, { sx: number; sy: number; n: number }>()
  for (const p of nodes) {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue
    const key = `${Math.floor(p.x / cell)},${Math.floor(p.y / cell)}`
    const b = buckets.get(key) ?? { sx: 0, sy: 0, n: 0 }
    b.sx += p.x
    b.sy += p.y
    b.n++
    buckets.set(key, b)
  }
  return [...buckets.values()].map((b) => ({ x: b.sx / b.n, y: b.sy / b.n, count: b.n }))
}
