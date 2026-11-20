/**
 * 探索进度 —— 把存档里的「踏勘过的驿站」变成玩家读得到的进度数字。
 *
 * 纯派生：判据全部来自 WAYSTATIONS（静态）与 visited（存档），不进协议、不进存档。
 * visited 是外部输入，可能是 null / 字符串 / 混进未知 id 与重复项 —— 按真驿站集合
 * 过滤去重，绝不让损坏存档把进度算成 12/9 或抛错。
 */
import { WAYSTATIONS } from '../waystation'

export interface ExplorationProgress {
  visited: number
  total: number
  remain: number
  ratio: number
  text: string
}

export function explorationProgress(visited: readonly string[]): ExplorationProgress {
  // string 集合：visited 是外部输入（string[]），这里只用来判「是不是真 id」
  const real = new Set<string>(WAYSTATIONS.map((w) => w.id))
  const seen = new Set<string>()
  if (Array.isArray(visited)) {
    for (const v of visited) {
      if (typeof v === 'string' && real.has(v)) seen.add(v)
    }
  }
  const visitedN = seen.size
  const total = WAYSTATIONS.length
  return {
    visited: visitedN,
    total,
    remain: Math.max(0, total - visitedN),
    ratio: total > 0 ? Math.max(0, Math.min(1, visitedN / total)) : 0,
    text: `${visitedN} / ${total}`,
  }
}
