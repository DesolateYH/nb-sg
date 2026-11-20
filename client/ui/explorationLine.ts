import { explorationProgress } from '../../shared/explorationProgress'

/**
 * 探索概览文本 —— 「踏勘几座驿站、覆盖几带、完成几成」一句话。
 *
 * explorationProgress 把探索进度算成数据，这里拼成一句能画在人物页/地图
 * 页脚的话。两处共用一处措辞，和进度数据一样从 visited 现算，不进存档。
 */
export function explorationLine(visited: readonly string[]): string {
  const p = explorationProgress(visited)
  return `踏勘 ${p.stations.got}/${p.stations.all} 驿 · 覆盖 ${p.zones.got}/${p.zones.all} 带 · ${p.percent}%`
}
