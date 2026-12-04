import { GRID_CELL, gridCenter } from './mapScaleGrid'
import { bandNameText } from './mapScaleBand'
import { bearingLabel } from './navHints'

/**
 * 两格之间的直线经过哪些格。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：说「从 A1 走到 D2」时，玩家想知道中间会穿过哪几格。按主轴逐格推进、
 * 副轴四舍五入，得到一条确定的格序列，两端各算各的也一致。
 *
 * 口径：步数取两轴里差得更远的那一轴；首尾都算在内；非法编号返回空数组。
 */

export function gridPathRefs(from: unknown, to: unknown): string[] {
  const a = gridCenter(from)
  const b = gridCenter(to)
  if (!a || !b) return []
  const c0 = Math.floor(a.x / GRID_CELL)
  const r0 = Math.floor(a.y / GRID_CELL)
  const dc = Math.floor(b.x / GRID_CELL) - c0
  const dr = Math.floor(b.y / GRID_CELL) - r0
  const steps = Math.max(Math.abs(dc), Math.abs(dr))
  const out: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps
    const c = Math.round(c0 + dc * t)
    const r = Math.round(r0 + dr * t)
    out.push(`${String.fromCharCode(65 + c)}${r + 1}`)
  }
  return out
}

/** 「E5 位于竹林」：某一格中心所在的带；非法编号为空串 */
export function refBandText(ref: unknown): string {
  const c = gridCenter(ref)
  if (!c) return ''
  const name = bandNameText(c.x, c.y)
  return name ? `${ref as string} ${name}` : ''
}

/** 从 (x,y) 去某一格中心的方位与直线距离，「东 · 约 5400 步」；已在格中心为「已在 E5」；坏输入为空串 */
export function refBearingText(x: number, y: number, ref: unknown): string {
  const c = gridCenter(ref)
  if (!c || !Number.isFinite(x) || !Number.isFinite(y)) return ''
  const dx = c.x - x
  const dy = c.y - y
  const bearing = bearingLabel(dx, dy)
  if (!bearing) return `已在 ${ref as string}`
  return `${bearing} · 约 ${Math.round(Math.hypot(dx, dy))} 步`
}

/** 「A1 → C1，途经 B1」；同一格为「两点都在 A1 格里」，相邻为「相邻无途经格」；非法编号为空串 */
export function gridPathText(from: unknown, to: unknown): string {
  const refs = gridPathRefs(from, to)
  if (refs.length === 0) return ''
  if (refs.length === 1) return `两点都在 ${refs[0]} 格里`
  const head = `${refs[0]} → ${refs[refs.length - 1]}`
  const mid = refs.slice(1, -1)
  if (mid.length === 0) return `${head}，两格相邻，中间没有别的格`
  return `${head}，途经 ${mid.join('、')}`
}
