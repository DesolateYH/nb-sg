/**
 * 精英猎记 —— 按每只精英的击杀次数生成一行猎记，从「见过」写到「熟门熟路」。
 *
 * 为什么要做：精英小传是首次击杀解锁的静态故事，但重复去打同一只精英这件事没有回报。
 * 猎记按次数分三档给评价，让「再打一次」有可读的变化。次数从外部传入的击杀 id 列表
 * 现算（每个 id 一次击杀，允许重复），不进协议、不进存档。
 *
 * ⚠ 三档门槛与文案是 demo 自创（官方无猎记系统）。
 */
import { ELITE_IDS, eliteLore } from './eliteLore'

const REAL = new Set<string>(ELITE_IDS)

export interface HuntRow {
  eliteId: string
  name: string
  count: number
  rank: number
  text: string
}

const RANKS: readonly string[] = [
  '未交手，只在谷壁下见过它的影子。',
  '交过一次手，知道它站在哪块石头上。',
  '打过几回，它起手的时机你已经摸清。',
  '老对手了，闭着眼都知道它下一步往哪走。',
]

function rankOf(count: number): number {
  if (count <= 0) return 0
  if (count === 1) return 1
  if (count < 3) return 2
  return 3
}

export function killCountOf(eliteId: unknown, kills: unknown): number {
  if (typeof eliteId !== 'string' || !REAL.has(eliteId)) return 0
  if (!Array.isArray(kills)) return 0
  let n = 0
  for (const id of kills) if (typeof id === 'string' && id === eliteId) n++
  return n
}

export function huntLog(kills: unknown): HuntRow[] {
  return ELITE_IDS.map((id) => {
    const count = killCountOf(id, kills)
    const rank = rankOf(count)
    return { eliteId: id, name: eliteLore(id)?.name ?? id, count, rank, text: RANKS[rank] }
  })
}

export function huntSummary(kills: unknown): { kinds: number; total: number; text: string } {
  let kinds = 0
  let total = 0
  if (Array.isArray(kills)) {
    const seen = new Set<string>()
    for (const id of kills) {
      if (typeof id === 'string' && REAL.has(id)) { seen.add(id); total++ }
    }
    kinds = seen.size
  }
  return { kinds, total, text: `${kinds} / ${ELITE_IDS.length} 种 · ${total} 次` }
}
