/**
 * 全域守门的既有数据接线 —— 把地标 / 驿站 / 山口 / 九域天气逐条过守门层。
 *
 * 为什么单独一层：守门函数只有被真实数据逐条跑过才算数。本层不改任何既有表，
 * 只对既有锚点做校验与汇总：坏坐标被跳过并计数，好坐标原样带出，两端从同一
 * tick 现算，不进协议、不进存档。
 *
 * ⚠ 汇总文案格式是 run5 蓝图下的 demo 自创内容。
 */
import {
  worldLandmarks, worldWaystations, type WorldAnchor,
} from './worldBounds'
import { mountainPassAnchors } from './mountainRanges'
import { worldWeatherZones } from './worldWeatherIntegration'
import {
  safeProvinceAt, safeWorldPoint, safeAltitudeAt,
  safeWorldWeatherAt, edgeCategory, type WorldEdgeCategory,
} from './boundaryGuards'

export interface GuardedAnchorRow {
  id: string
  x: number
  y: number
  point: { x: number; y: number }
  province: string | null
  category: WorldEdgeCategory
}

function guardAnchors(anchors: readonly WorldAnchor[]): { rows: GuardedAnchorRow[]; skipped: number } {
  const rows: GuardedAnchorRow[] = []
  let skipped = 0
  for (const a of anchors) {
    const point = safeWorldPoint(a.x, a.y)
    if (!point) { skipped++; continue }
    rows.push({
      id: a.id, x: a.x, y: a.y, point,
      province: safeProvinceAt(a.x, a.y),
      category: edgeCategory(a.x, a.y),
    })
  }
  return { rows, skipped }
}

/** 既有地标逐条过守门 */
export function guardedLandmarks(): { rows: GuardedAnchorRow[]; skipped: number } {
  return guardAnchors(worldLandmarks())
}

/** 既有驿站逐条过守门 */
export function guardedWaystations(): { rows: GuardedAnchorRow[]; skipped: number } {
  return guardAnchors(worldWaystations())
}

export interface GuardedPassRow extends GuardedAnchorRow {
  altitude: number | null
}

/** 十八处山口：坐标过世界点守门，海拔走域内局部坐标查表 */
export function guardedPasses(): { rows: GuardedPassRow[]; skipped: number } {
  const rows: GuardedPassRow[] = []
  let skipped = 0
  for (const a of mountainPassAnchors()) {
    const point = safeWorldPoint(a.x, a.y)
    if (!point) { skipped++; continue }
    rows.push({
      id: a.id, x: a.x, y: a.y, point,
      province: safeProvinceAt(a.x, a.y),
      category: edgeCategory(a.x, a.y),
      altitude: safeAltitudeAt(a.province, a.pass.x, a.pass.y),
    })
  }
  return { rows, skipped }
}

export interface GuardedZoneRow {
  province: string
  center: { x: number; y: number }
  point: { x: number; y: number }
  weather: ReturnType<typeof safeWorldWeatherAt>
}

/** 九域天气分区：坏 tick 或坏坐标整行跳过，skipped 如实计数 */
export function guardedWeatherZones(tick: number): { rows: GuardedZoneRow[]; skipped: number } {
  const zones = worldWeatherZones(tick)
  const rows: GuardedZoneRow[] = []
  let skipped = 0
  for (const z of zones) {
    const point = safeWorldPoint(z.center.x, z.center.y)
    const weather = safeWorldWeatherAt(z.center.x, z.center.y, tick)
    if (!point || !weather) { skipped++; continue }
    rows.push({ province: z.province, center: z.center, point, weather })
  }
  return { rows, skipped }
}

export interface BoundaryGuardSummary {
  landmarks: number
  waystations: number
  passes: number
  zones: number
  skipped: number
  text: string
}

/** 汇总：所有计数都来自上面四张守门表，坏 tick 返回 null */
export function boundaryGuardSummary(tick: number): BoundaryGuardSummary | null {
  const lm = guardedLandmarks()
  const ws = guardedWaystations()
  const ps = guardedPasses()
  const zones = guardedWeatherZones(tick)
  if (zones.rows.length === 0) return null
  const skipped = lm.skipped + ws.skipped + ps.skipped + zones.skipped
  return {
    landmarks: lm.rows.length,
    waystations: ws.rows.length,
    passes: ps.rows.length,
    zones: zones.rows.length,
    skipped,
    text: `全域守门 · ${lm.rows.length} 地标 / ${ws.rows.length} 驿站 / ${ps.rows.length} 山口 / ${zones.rows.length} 域 · ${skipped} 跳过`,
  }
}
