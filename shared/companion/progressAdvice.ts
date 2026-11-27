/**
 * 踏勘进度读数：驿站点亮数 / 总数与百分比。复用 explorationProgress。
 */
import { explorationProgress } from '../explorationProgress'

export interface ProgressAdvice { got: number; total: number; percent: number; text: string }

export function progressAdvice(visited: unknown): ProgressAdvice {
  const p = explorationProgress((Array.isArray(visited) ? visited : []) as string[])
  return {
    got: p.stations.got,
    total: p.stations.all,
    percent: p.percent,
    text: `驿站 ${p.stations.got}/${p.stations.all} · ${p.percent}%`,
  }
}
