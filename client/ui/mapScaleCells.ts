import { GRID_CELL, gridCenter } from './mapScaleGrid'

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
