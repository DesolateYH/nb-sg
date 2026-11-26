/**
 * 九域地图标记 → 全屏地图图元的**纯数据桥**。
 *
 * 为什么单独成模块：shared/world/worldMarkers.ts 只给世界坐标下的真值，
 * 屏幕像素由 client/ui/worldMap.ts 的 toMap / worldMapLayout 决定；shared 不能
 * 反向依赖 client，所以桥接放在 client/ui 一侧。画法（worldMapView）只读这里
 * 产出的字段，自己不重算坐标公式，也不另抄一份首领时刻表。
 *
 * 真值全部来自既有表：标记与活跃首领走 worldMarkers（底层是 GATES / GATE_NODES /
 * MOB_SPAWNS / worldBossAt / LANDMARKS / waystationLore），投影走 toMap。
 * 不进协议、不进存档、不新增实体 id。
 */
import { toMap, type MapLayout } from './worldMap'
import { worldBossAt } from '../../shared/worldBoss'
import { worldMarkers, markerCaption, type WorldMarker } from '../../shared/world/worldMarkers'

export interface WorldMarkerPoint extends WorldMarker {
  /** 投影到全屏地图上的屏幕像素 */
  sx: number
  sy: number
  /** 此刻活跃的世界首领（画光环用）；只有对应的 boss 标记为 true */
  active: boolean
}

/** 全部标记按地图排版投影成屏幕点；活跃首领用 worldBossAt 的 spawnId 对齐。 */
export function worldMarkerPoints(l: MapLayout, tick: number): WorldMarkerPoint[] {
  const boss = worldBossAt(tick)
  return worldMarkers().map((m) => {
    const p = toMap(m.x, m.y, l)
    return {
      ...m,
      sx: p.x,
      sy: p.y,
      active: boss !== null && m.kind === 'boss' && m.id === boss.spawnId,
    }
  })
}

/** 带屏幕位置的说明：坐标走 worldMarkerPoints（即 toMap），文案走 markerCaption */
export interface MarkerCaptionPoint {
  sx: number
  sy: number
  text: string
}

/** 某个标记的图上说明点；图上没有这个 id 返回 null */
export function markerCaptionPoint(
  l: MapLayout, tick: number, id: string,
): MarkerCaptionPoint | null {
  const p = worldMarkerPoints(l, tick).find((x) => x.id === id)
  if (!p) return null
  return { sx: p.sx, sy: p.sy, text: markerCaption(id, tick) }
}
