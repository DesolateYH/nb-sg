/**
 * 全域守门呈现层 —— 把守门四态与已校验锚点翻成可读文案。
 * 纯派生：坐标分类回 boundaryGuards，锚点回既有世界表；坏输入给空串，
 * 不把 NaN / 原型链键写进界面。不进协议、不进存档。
 *
 * ⚠ 文案格式是 run5 蓝图下的 demo 自创内容。
 */
import {
  edgeCategory, safeWorldPoint, type WorldEdgeCategory,
} from './boundaryGuards'
import {
  guardedLandmarks, guardedWaystations, guardedPasses, boundaryGuardSummary,
  type GuardedAnchorRow,
} from './boundaryGuardsIntegration'

const CATEGORY_TEXT: Readonly<Record<WorldEdgeCategory, string>> = Object.freeze({
  inside: '界内', edge: '边缘', outside: '界外', invalid: '无效',
})

/** 边界四态中文名；未知分类（含原型链键）给空串 */
export function edgeCategoryText(category: unknown): string {
  if (typeof category !== 'string'
    || !Object.prototype.hasOwnProperty.call(CATEGORY_TEXT, category)) return ''
  return CATEGORY_TEXT[category as WorldEdgeCategory]
}

/** 世界坐标文案：四舍五入 + 四态；坏坐标给空串 */
export function guardedPointText(x: number, y: number): string {
  const point = safeWorldPoint(x, y)
  if (!point) return ''
  return `(${Math.round(point.x)}, ${Math.round(point.y)}) · ${edgeCategoryText(edgeCategory(point.x, point.y))}`
}

export interface GuardedAnchorRowView { id: string; text: string }

/** 已校验锚点的图例行；坏种类给空 */
export function guardedAnchorRows(kind: string): GuardedAnchorRowView[] {
  let rows: readonly GuardedAnchorRow[]
  if (kind === 'landmark') rows = guardedLandmarks().rows
  else if (kind === 'waystation') rows = guardedWaystations().rows
  else if (kind === 'pass') rows = guardedPasses().rows
  else return []
  return rows.map((r) => ({
    id: r.id,
    text: `${r.id} · (${Math.round(r.x)}, ${Math.round(r.y)}) · ${edgeCategoryText(r.category)}`,
  }))
}

/** 总览标题直接复述汇总行，坏 tick 给空串 */
export function boundaryGuardHeadline(tick: number): string {
  return boundaryGuardSummary(tick)?.text ?? ''
}
