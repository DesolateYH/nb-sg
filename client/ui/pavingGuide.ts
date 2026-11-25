/**
 * 石铺读数文案 —— 把 pavingCurve / pavingScatter 的数据翻成可直接贴到 HUD 的文本。
 * 纯派生：不存状态、不引用 Phaser/DOM；坏输入一律给空串或零值，
 * 绝不把 NaN / undefined 写进界面。
 *
 * ⚠ 文案格式是 run5 蓝图下的 demo 自创内容。
 */
import { pavingRadiusAt, pavingOutline } from '../render/pavingCurve'
import type { PavingStone } from '../render/pavingScatter'

/** 某角度的半径读数；坏角度给空串 */
export function pavingRadiusText(angle: number): string {
  if (typeof angle !== 'number' || !Number.isFinite(angle)) return ''
  const r = pavingRadiusAt(angle)
  if (!Number.isFinite(r)) return ''
  return `${Math.round(r)}px`
}

export interface PavingOutlineStats {
  count: number
  minRadius: number
  maxRadius: number
  spanX: number
  spanY: number
}

const ZERO_STATS: PavingOutlineStats = Object.freeze({
  count: 0, minRadius: 0, maxRadius: 0, spanX: 0, spanY: 0,
})

/** 轮廓统计从轮廓现算：坏步数 / 坏中心返回共享零值 */
export function pavingOutlineStats(steps: number, cx: number, cy: number): PavingOutlineStats {
  const pts = pavingOutline(steps, cx, cy)
  if (pts.length === 0) return ZERO_STATS
  let minR = Infinity; let maxR = -Infinity
  let minX = Infinity; let maxX = -Infinity
  let minY = Infinity; let maxY = -Infinity
  for (const p of pts) {
    const r = Math.hypot(p.x - cx, p.y - cy)
    minR = Math.min(minR, r); maxR = Math.max(maxR, r)
    minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x)
    minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y)
  }
  if (![minR, maxR, minX, maxX, minY, maxY].every(Number.isFinite)) return ZERO_STATS
  return { count: pts.length, minRadius: minR, maxRadius: maxR, spanX: maxX - minX, spanY: maxY - minY }
}

/** 单颗石缝文案；坏条目给空串 */
export function pavingStoneText(stone: PavingStone): string {
  if (!stone || typeof stone !== 'object') return ''
  if (![stone.x, stone.y, stone.w, stone.alpha].every(Number.isFinite)) return ''
  return `石缝 (${Math.round(stone.x)}, ${Math.round(stone.y)}) · ${Math.round(stone.w)}px`
}

/** 撒点总览：从撒点数据现算宽度区间，坏数组或坏条目都不产出 NaN */
export function pavingLegendText(stones: readonly PavingStone[]): string {
  if (!Array.isArray(stones) || stones.length === 0) return ''
  let min = Infinity; let max = -Infinity
  for (const s of stones) {
    if (!s || typeof s !== 'object' || !Number.isFinite(s.w)) return ''
    min = Math.min(min, s.w); max = Math.max(max, s.w)
  }
  return `村口石铺 · ${stones.length} 处石缝 · 石宽 ${Math.round(min)}–${Math.round(max)}px`
}
