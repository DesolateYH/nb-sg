/**
 * 山脉呈现层 —— 把 mountainRanges 的几何读数翻成图例、文案与世界坐标标记。
 * 纯派生：不存状态，海拔/山口/包围盒一律回 mountainRanges 现算；不进协议存档。
 *
 * ⚠ 域名、高度带中文名与图例文案都是 run5 蓝图下的 demo 自创内容。
 */
import { ALL_PROVINCES, worldAt, type ProvinceId } from './worldBounds'
import {
  altitudeBandOf, mountainRangeOf, passById, rangeBounds,
  type AltitudeBand,
} from './mountainRanges'

export const ALTITUDE_BAND_LABELS: Readonly<Record<AltitudeBand, string>> = Object.freeze({
  foot: '山脚', slope: '山坡', highland: '高地', snow: '雪线之上',
})

/** 高度读数 → `${米数}m · ${高度带}`；未知域 / 非有限读数给空串 */
export function altitudeText(id: string, altitude: number): string {
  const range = mountainRangeOf(id)
  if (!range || !Number.isFinite(altitude)) return ''
  return `${Math.round(altitude)}m · ${ALTITUDE_BAND_LABELS[altitudeBandOf(id, altitude)]}`
}

/** 山口文案：域名 + 山口 id + 半宽；任一项查不到就给空串 */
export function passLabel(id: string, passId: string): string {
  const range = mountainRangeOf(id)
  const pass = passById(id, passId)
  if (!range || !pass) return ''
  return `${range.name} · ${pass.id}（宽 ${pass.width}）`
}

export interface MountainLegendRow {
  id: ProvinceId
  name: string
  label: string
  snowText: string
  passCount: number
  center: { x: number; y: number }
}

/** 九域山脉图例：中心点由包围盒中点换算到世界坐标，不另存一份坐标表 */
export function mountainLegendRows(): MountainLegendRow[] {
  return ALL_PROVINCES.map((id) => {
    const range = mountainRangeOf(id)!
    const bounds = rangeBounds(id)!
    const localX = (bounds.minX + bounds.maxX) / 2
    const localY = (bounds.minY + bounds.maxY) / 2
    const center = worldAt(id, localX, localY) ?? { x: 0, y: 0 }
    return {
      id,
      name: range.name,
      label: `${range.name} · ${range.passes.length} 处山口 · 雪线 ${range.snowLine}m`,
      snowText: `雪线 ${range.snowLine}m`,
      passCount: range.passes.length,
      center,
    }
  })
}

/** 总览：山口总数与雪线区间全部现算，不抄常量 */
export function mountainSummaryText(): string {
  const ranges = ALL_PROVINCES.map((id) => mountainRangeOf(id)!)
  const passes = ranges.reduce((n, r) => n + r.passes.length, 0)
  const snowLines = ranges.map((r) => r.snowLine)
  return `九域山脉 · ${passes} 处山口 · 雪线 ${Math.min(...snowLines)}–${Math.max(...snowLines)}m`
}
