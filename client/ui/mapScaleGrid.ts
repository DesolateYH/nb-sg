import { MAP_H, MAP_W } from '../../shared/constants'
import { ninePartText } from './worldMapNine'

/**
 * 全图方格编号：把 9600 见方的图切成 8×8 格，格号形如「B4」。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：「在中竹林的东边」这种说法对不上图，玩家没法互相报点。
 * 给每格一个固定编号，可以说「去 B4 采竹笋」，地图上的格线也按同一套编号标。
 *
 * 口径：列用字母 A 起（自西向东），行用数字 1 起（自北向南）；越界坐标夹回边上的格。
 * ⚠ 一格 1200 步与编号方式是 demo 自创，官方图没有方格编号。
 */

/** 一格的边长（世界步数）；demo 自创 */
export const GRID_CELL = 1200

const COLS = Math.round(MAP_W / GRID_CELL)
const ROWS = Math.round(MAP_H / GRID_CELL)

function clampIdx(v: number, count: number): number {
  return Math.min(count - 1, Math.max(0, v))
}

/** 坐标所在方格的编号，如 「B4」；非有限坐标返回空串 */
export function gridRef(x: number, y: number): string {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return ''
  const col = clampIdx(Math.floor(x / GRID_CELL), COLS)
  const row = clampIdx(Math.floor(y / GRID_CELL), ROWS)
  return `${String.fromCharCode(65 + col)}${row + 1}`
}

const REF = /^([A-H])([1-8])$/

/** 方格编号反查该格中心的世界坐标；格式不对或不是字符串返回 null */
export function gridCenter(ref: unknown): { x: number; y: number } | null {
  if (typeof ref !== 'string') return null
  const m = REF.exec(ref)
  if (!m) return null
  const col = m[1].charCodeAt(0) - 65
  const row = Number(m[2]) - 1
  return { x: col * GRID_CELL + GRID_CELL / 2, y: row * GRID_CELL + GRID_CELL / 2 }
}

/** 相邻的格号（最多八个，行优先，出界的不算）；非法编号为空数组 */
export function neighborRefs(ref: unknown): string[] {
  const c = gridCenter(ref)
  if (!c) return []
  const col = Math.floor(c.x / GRID_CELL)
  const row = Math.floor(c.y / GRID_CELL)
  const out: string[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const r = row + dr
      const k = col + dc
      if (r < 0 || k < 0 || r >= ROWS || k >= COLS) continue
      out.push(`${String.fromCharCode(65 + k)}${r + 1}`)
    }
  }
  return out
}

/** 「约 2.0 格」：一段距离约等于几格，保留一位小数；负数与坏输入为空串 */
export function gridSpanText(dist: number): string {
  if (!Number.isFinite(dist) || dist < 0) return ''
  return `约 ${(dist / GRID_CELL).toFixed(1)} 格`
}

/** 「B4 格 · 位于全图西部」：格号加九宫方位；非有限坐标为空串 */
export function gridCaptionText(x: number, y: number): string {
  const ref = gridRef(x, y)
  if (!ref) return ''
  return `${ref} 格 · ${ninePartText(x, y)}`
}

/** 「全图 9600 步见方，共 8×8 格」：全图规模一句话（边长取自 MAP_W，格数由格宽推出） */
export function mapSizeText(): string {
  return `全图 ${MAP_W} 步见方，共 ${COLS}×${ROWS} 格`
}

/** 方格图例：一格多少步，列行的编号范围（与 gridRef 的 A-H、1-8 一致） */
export function gridLegendText(): string {
  return `每格 ${GRID_CELL} 步，列 A–H，行 1–8`
}
