/**
 * 相邻地块（纯派生，建造时提示「旁边是哪一块」）。
 *
 * 列出上下左右四个方向里仍在地块范围内的邻格，按 北、南、西、东 的顺序，
 * 每项带方向字与 plotLabel 门牌。非法坐标给空数组。不进协议、不进存档。
 */
import { plotLabel } from './plotLabel'

export interface PlotNeighbor {
  dir: '北' | '南' | '西' | '东'
  label: string
}

export function plotNeighbors(gx: number, gy: number): PlotNeighbor[] {
  if (!Number.isSafeInteger(gx) || !Number.isSafeInteger(gy)) return []
  const cells: [PlotNeighbor['dir'], number, number][] = [
    ['北', gx, gy - 1],
    ['南', gx, gy + 1],
    ['西', gx - 1, gy],
    ['东', gx + 1, gy],
  ]
  const out: PlotNeighbor[] = []
  for (const [dir, x, y] of cells) {
    const label = plotLabel(x, y)
    if (label !== '') out.push({ dir, label })
  }
  return out
}
