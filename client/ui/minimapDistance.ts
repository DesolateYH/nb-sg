import { MAP_W } from '../../shared/constants'
import { bearingLabel } from './navHints'

/**
 * 小地图上两点之间的像素距离换算成世界步数。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：玩家在小地图上估「那边大概多远」时只有像素概念。把两点的像素差按
 * 全图宽 / 小地图宽换回步数，读数才和寻路、横穿耗时用的是同一把尺。
 *
 * 口径：小地图是全图的正投影，所以比例就是 MAP_W / rectW（不压缩 Y）。
 * 坏输入返回 null，与「两点重合得 0」区分开。
 */

/** 两点像素差 (dxPx, dyPx) 在宽 rectW 的小地图上对应的世界步数；坏输入为 null */
export function minimapSteps(dxPx: number, dyPx: number, rectW: number): number | null {
  if (!Number.isFinite(dxPx) || !Number.isFinite(dyPx)) return null
  if (!Number.isFinite(rectW) || rectW <= 0) return null
  const steps = Math.hypot(dxPx, dyPx) * (MAP_W / rectW)
  return Number.isFinite(steps) ? steps : null
}

/** 世界位移 (dxW, dyW) 在宽 rectW 的小地图上的像素位移（minimapSteps 的逆）；坏输入为 null */
export function worldToMinimapPx(dxW: number, dyW: number, rectW: number): { dx: number; dy: number } | null {
  if (!Number.isFinite(dxW) || !Number.isFinite(dyW)) return null
  if (!Number.isFinite(rectW) || rectW <= 0) return null
  const s = rectW / MAP_W
  return { dx: dxW * s, dy: dyW * s }
}

/** 「约 571 步」；坏输入为空串 */
export function minimapDistanceText(dxPx: number, dyPx: number, rectW: number): string {
  const steps = minimapSteps(dxPx, dyPx, rectW)
  if (steps === null) return ''
  return `约 ${Math.round(steps)} 步`
}

/** 「东 · 约 571 步」：方位（按世界向量）加距离；同一点或坏输入为空串 */
export function minimapBearingText(dxPx: number, dyPx: number, rectW: number): string {
  const steps = minimapSteps(dxPx, dyPx, rectW)
  if (steps === null) return ''
  const scale = MAP_W / rectW
  const bearing = bearingLabel(dxPx * scale, dyPx * scale)
  if (!bearing) return ''
  return `${bearing} · ${minimapDistanceText(dxPx, dyPx, rectW)}`
}
