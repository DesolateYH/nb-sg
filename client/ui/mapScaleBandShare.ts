import { MAP_H, MAP_W } from '../../shared/constants'
import { ringAt, type Terrain } from '../../shared/map'
import { bandMarks } from './worldMap'

/**
 * 四带各占全图面积的比例。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：「竹林」「乱石岗」只说名字，玩家不知道每带占多大地方。给出面积比例，
 * 才能说「乱石岗占了大半张图」，对规模有个直观的感受。
 *
 * 口径：在全图上按 n×n 等距取格心，统计每格落在哪一带（与 ringAt 同口径），
 * 再除以总格数。是采样近似，不是解析面积；n 为非正整数时四带都为 0。
 */

export type BandFractions = Record<Terrain, number>

export function bandAreaFractions(n: number = 48): BandFractions {
  const counts: BandFractions = { bamboo: 0, creek: 0, ruins: 0, scree: 0 }
  if (!Number.isInteger(n) || n <= 0) return counts
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = ((i + 0.5) / n) * MAP_W
      const y = ((j + 0.5) / n) * MAP_H
      counts[ringAt(x, y)] += 1
    }
  }
  const total = n * n
  return {
    bamboo: counts.bamboo / total,
    creek: counts.creek / total,
    ruins: counts.ruins / total,
    scree: counts.scree / total,
  }
}

const ORDER: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

/** 「竹林 10% · 溪谷 20% · …」：带名取自 worldMap 的带锚点表；任一比例非有限为空串 */
export function bandShareText(f: BandFractions): string {
  if (!ORDER.every((t) => Number.isFinite(f[t]))) return ''
  const labels = bandMarks()
  return ORDER.map((t) => {
    const label = labels.find((m) => m.band === t)?.label ?? ''
    return `${label} ${Math.round(f[t] * 100)}%`
  }).join(' · ')
}
