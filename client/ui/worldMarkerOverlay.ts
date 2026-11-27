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
import {
  worldMarkers, markerCaption, sanitizeWorldMarkers,
  type WorldMarker, type WorldMarkerInput,
} from '../../shared/world/worldMarkers'

export interface WorldMarkerPoint extends WorldMarker {
  /** 投影到全屏地图上的屏幕像素 */
  sx: number
  sy: number
  /** 此刻活跃的世界首领（画光环用）；只有对应的 boss 标记为 true */
  active: boolean
}

/** 投影公式只写一份：内建标记与外部候选都走这里，绝不另算一套坐标。 */
function projectMarkers(
  l: MapLayout, tick: number, marks: readonly WorldMarker[],
): WorldMarkerPoint[] {
  const boss = worldBossAt(tick)
  return marks.map((m) => {
    const p = toMap(m.x, m.y, l)
    return {
      ...m,
      sx: p.x,
      sy: p.y,
      active: boss !== null && m.kind === 'boss' && m.id === boss.spawnId,
    }
  })
}

/** 全部标记按地图排版投影成屏幕点；活跃首领用 worldBossAt 的 spawnId 对齐。 */
export function worldMarkerPoints(l: MapLayout, tick: number): WorldMarkerPoint[] {
  return projectMarkers(l, tick, worldMarkers())
}

/**
 * 外部候选 → 图元：先过 canonicalMarkerOf/sanitizeWorldMarkers 真表守门再投影。
 * 调用方塞进来的伪名与伪坐标只会被丢弃，图上仍落在真表位置，active 同源 worldBossAt。
 */
export function sanitizedWorldMarkerPoints(
  l: MapLayout, tick: number, input: readonly WorldMarkerInput[],
): WorldMarkerPoint[] {
  return projectMarkers(l, tick, sanitizeWorldMarkers(input))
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

/**
 * 外部候选 → 图上说明点：坐标走 sanitizedWorldMarkerPoints（真表投影），
 * 文案走 markerCaption（真表名字/分组/脚下带名/当前首领标注）。伪名与伪坐标
 * 只会被守门丢掉，不会出现在任何一行的像素或文案里。
 */
export function sanitizedMarkerCaptionPoints(
  l: MapLayout, tick: number, input: readonly WorldMarkerInput[],
): MarkerCaptionPoint[] {
  return sanitizedWorldMarkerPoints(l, tick, input).map((p) => ({
    sx: p.sx,
    sy: p.sy,
    text: markerCaption(p.id, tick),
  }))
}

/** 图元不变量审计（纯）：屏幕点必须有限、id 必须唯一；返回可读问题清单，空 = 全绿 */
export function auditWorldMarkerPoints(points: readonly WorldMarkerPoint[]): string[] {
  const issues: string[] = []
  const seen = new Set<string>()
  for (const p of points) {
    if (!Number.isFinite(p.sx) || !Number.isFinite(p.sy)) issues.push(`${p.id} 投影非有限`)
    if (seen.has(p.id)) issues.push(`${p.id} 重复 id`)
    seen.add(p.id)
  }
  return issues
}
