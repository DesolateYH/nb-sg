import { waystationOf } from '../../shared/waystation'

/**
 * 驿站路线折线：把一串驿站 id 连成线段，供全屏地图画「走过 / 计划走的路线」。
 * **纯函数**，不碰 Phaser，可在 node 单测。
 *
 * 为什么要：走遍巴郡是那条成就，可玩家在地图上只看得到九个孤立的点，
 * 看不出「我下一步该串哪几座」。把访问顺序连成线，就是一条看得见的计划。
 * 只产线段数据（相邻两站的坐标），画法交给 worldMapView。
 *
 * 未知 id 跳过；不足两座返回空（一条线至少要两段端点）；重复 id 按出现
 * 顺序保留 —— 路线就是「走的顺序」，同站去两次是两段。
 */
export interface RouteSeg {
  x1: number
  y1: number
  x2: number
  y2: number
}

export function waystationRouteLine(ids: readonly string[]): RouteSeg[] {
  if (!Array.isArray(ids)) return []
  const pts = ids
    .map((id) => (typeof id === 'string' ? waystationOf(id) : null))
    .filter((w): w is NonNullable<typeof w> => w !== null)
  const out: RouteSeg[] = []
  for (let i = 1; i < pts.length; i++) {
    out.push({ x1: pts[i - 1].x, y1: pts[i - 1].y, x2: pts[i].x, y2: pts[i].y })
  }
  return out
}
