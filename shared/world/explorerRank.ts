/**
 * 探路者阶位 —— 把踏勘过的驿站与地标数折成一个「探索者身份」：斥候→游侠→探路者→制图师。
 *
 * 为什么要做：探索进度给的是「9/9 驿站」这种原始计数，缺一个「我算什么样的探索者」
 * 的身份。阶位把两类发现合成分数并分段，给玩家一个可追求的目标。全部从已有的
 * visited / seen 列表现算，不进协议、不进存档；换机按同一列表复算。
 *
 * ⚠ 四档名称与门槛是 demo 自创（官方无探索阶位）。
 */
import { WAYSTATIONS } from '../waystation'
import { LANDMARKS } from './landmarks'

export interface ExplorerCtx {
  visitedWaystations: readonly string[] | null
  seenLandmarks: readonly string[] | null
}

export interface ExplorerRank {
  id: string
  name: string
  min: number
}

export const RANKS: readonly ExplorerRank[] = [
  { id: 'scout', name: '斥候', min: 0 },
  { id: 'ranger', name: '游侠', min: 3 },
  { id: 'pathfinder', name: '探路者', min: 7 },
  { id: 'cartographer', name: '制图师', min: 11 },
] as const

const REAL = new Set<string>([
  ...WAYSTATIONS.map((w) => w.id),
  ...LANDMARKS.map((l) => l.id),
])

function count(ids: unknown): number {
  if (!Array.isArray(ids)) return 0
  const seen = new Set<string>()
  for (const id of ids) if (typeof id === 'string' && REAL.has(id)) seen.add(id)
  return seen.size
}

export function explorerScore(ctx: ExplorerCtx | null | undefined): number {
  if (!ctx) return 0
  return count(ctx.visitedWaystations) + count(ctx.seenLandmarks)
}

function rankAt(score: number): ExplorerRank {
  let r: ExplorerRank = RANKS[0]
  for (const x of RANKS) if (score >= x.min) r = x
  return r
}

export function explorerRank(ctx: ExplorerCtx | null | undefined): ExplorerRank {
  return rankAt(explorerScore(ctx))
}

export function explorerProgress(ctx: ExplorerCtx | null | undefined): {
  current: ExplorerRank; next: ExplorerRank | null; remain: number; text: string
} {
  const score = explorerScore(ctx)
  const current = rankAt(score)
  const next = RANKS.find((r) => r.min > score) ?? null
  const remain = next ? next.min - score : 0
  const idx = RANKS.indexOf(current) + 1
  return { current, next, remain, text: `${idx} / ${RANKS.length}` }
}
