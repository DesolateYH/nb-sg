/**
 * 驿站路网统计 —— 把「已踏勘的驿站」读成一张可直达的路网：几座节点、几条路线。
 *
 * 为什么要做：探索进度说「9/9 驿站」，但玩家想知道的是「我能从这张网上去多少地方」。
 * 路网统计把已踏勘驿站两两配对，算出可直达路线数（n 选 2），让「多踏勘一座」的
 * 收益从 +1 变成 +n——这是驿站网真正的价值。纯派生，不进协议、不进存档。
 *
 * ⚠ 「可直达路线 = 两两配对」是 demo 自创的读法（驿站实际可直达任意已踏勘驿站）。
 */
import { WAYSTATIONS } from '../waystation'

const REAL = new Set<string>(WAYSTATIONS.map((w) => w.id))

function realIds(visited: unknown): string[] {
  if (!Array.isArray(visited)) return []
  const seen = new Set<string>()
  for (const id of visited) if (typeof id === 'string' && REAL.has(id)) seen.add(id)
  return Array.from(seen)
}

export function networkRows(visited: unknown): Array<{ from: string; to: string }> {
  const ids = realIds(visited)
  const rows: Array<{ from: string; to: string }> = []
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) rows.push({ from: ids[i], to: ids[j] })
  }
  return rows
}

export function networkStats(visited: unknown): {
  visited: number; total: number; edges: number; text: string
} {
  const ids = realIds(visited)
  const visitedN = ids.length
  const total = WAYSTATIONS.length
  // 0 座或 1 座时直接给 +0：否则 0 * -1 / 2 会得到 -0，严格相等断言会挂
  const edges = visitedN < 2 ? 0 : (visitedN * (visitedN - 1)) / 2
  return { visited: visitedN, total, edges, text: `${visitedN} / ${total} 驿 · ${edges} 路` }
}
