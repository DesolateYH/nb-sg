/**
 * 竞技场对手分差区间文案 —— 把两人积分差读成「势均力敌…实力悬殊」。
 *
 * 纯数据派生，不进协议/存档：分差来自 arenaMatch 的 matchGap，两端各算各的。
 * ⚠ 区间边界与文案全部 **demo 自创**：《QQ三国》没有竞技场分差提示。
 */
import { matchGap } from './arenaMatch'

export interface MatchBand {
  id: string
  label: string
  /** 该档包含的最大分差（含）。最后一档为 Infinity */
  maxGap: number
}

/** 由小到大的分差区间。demo 自创 */
export const MATCH_BANDS: readonly MatchBand[] = [
  { id: 'even', label: '势均力敌', maxGap: 50 },
  { id: 'close', label: '略有差距', maxGap: 150 },
  { id: 'clear', label: '差距明显', maxGap: 300 },
  { id: 'lopsided', label: '实力悬殊', maxGap: Infinity },
]

/** 分差落在哪一档；负数或非有限返回 null，不伪造区间 */
export function matchBandOf(gap: number): MatchBand | null {
  if (!Number.isFinite(gap) || gap < 0) return null
  for (const band of MATCH_BANDS) {
    if (gap <= band.maxGap) return band
  }
  return null
}

/**
 * 两人积分的分差文案：「略有差距（分差 120）」。
 * 任一积分非有限时返回空串，调用方直接不显示。
 */
export function matchBandLine(a: number, b: number): string {
  const gap = matchGap(a, b)
  const band = matchBandOf(gap)
  if (!band) return ''
  return `${band.label}（分差 ${Math.round(gap)}）`
}
