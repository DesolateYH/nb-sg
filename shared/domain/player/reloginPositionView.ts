/**
 * 重登落点文案 —— 把落点守门的两态读数翻成可读提示。
 * 纯派生：不存状态、不引用 Phaser/DOM；坏输入给空串，不把 NaN / Infinity
 * 写进入场提示。
 *
 * ⚠ 文案格式是 run5 蓝图下的 demo 自创内容。
 */
import type { SafePosition, ReloginSource } from './reloginPosition'

const SOURCE_TEXT: Readonly<Record<ReloginSource, string>> = Object.freeze({
  candidate: '原位复归',
  spawn: '回到出生点',
})

/** 来源文案；未知来源（含原型链键）给空串 */
export function reloginSourceText(source: unknown): string {
  if (typeof source !== 'string'
    || !Object.prototype.hasOwnProperty.call(SOURCE_TEXT, source)) return ''
  return SOURCE_TEXT[source as ReloginSource]
}

function validPoint(p: unknown): p is SafePosition {
  if (!p || typeof p !== 'object') return false
  const o = p as SafePosition
  return Number.isFinite(o.x) && Number.isFinite(o.y)
}

/** 一行落点读数；坏坐标或坏来源给空串 */
export function reloginPositionText(p: SafePosition): string {
  if (!validPoint(p)) return ''
  const source = reloginSourceText(p.source)
  if (!source) return ''
  return `(${Math.round(p.x)}, ${Math.round(p.y)}) · ${source}`
}

/** 入场提示：直接复用落点读数，坏输入给空串 */
export function reloginHintText(p: SafePosition): string {
  const text = reloginPositionText(p)
  return text ? `已为你安排落点：${text}` : ''
}

/** 距参照点的像素距离；溢出或非有限坐标给空串 */
export function reloginDistanceText(p: SafePosition, origin: { x: number; y: number }): string {
  if (!validPoint(p) || !validPoint(origin)) return ''
  const d = Math.hypot(p.x - origin.x, p.y - origin.y)
  // 地图尺度是万级像素；1e308 这种「有限但离谱」的坐标算出的距离没有意义，
  // 印进界面只会是一串指数记数法。
  if (!Number.isFinite(d) || d > 1e9) return ''
  return `距参照点 ${Math.round(d)}px`
}

export interface ReloginPositionRow { index: number; text: string }

/** 批量视图：坏条目留空文案但保留下标，输入数组不改 */
export function reloginPositionRows(list: readonly SafePosition[]): ReloginPositionRow[] {
  if (!Array.isArray(list)) return []
  return list.map((p, index) => ({ index, text: reloginPositionText(p) }))
}
