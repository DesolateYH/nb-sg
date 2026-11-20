/**
 * 图鉴下一目标 —— 在还没点亮的条目里挑一条「最省事」的，并说清怎么点亮。
 *
 * 全部从图鉴索引与点亮集合现算，两端同值，不进协议也不进存档。挑法（demo 自创）：
 * 门槛 need 低的优先，并列时按索引顺序 —— 这样开局指向第一只竹叶青，而不是
 * 一件你根本还没见过的 12 级造物。
 */
import { CODEX_ENTRIES, type CodexCategory, type CodexRarity } from './codexIndex'
import { codexProgress, type CodexInput } from './codexProgress'

export interface CodexTarget {
  id: string
  name: string
  category: CodexCategory
  rarity: CodexRarity
  need: number
  /** 一句话说清怎么点亮，文案两端共用 */
  how: string
}

function howOf(e: (typeof CODEX_ENTRIES)[number]): string {
  if (e.category === 'mob') {
    return e.sourceId === 'elite'
      ? `击杀 ${e.need} 只守关精英`
      : `累计击杀 ${e.need} 只这种怪`
  }
  if (e.category === 'equip') return '获得或穿上这件装备'
  if (e.category === 'gather') return '采集到这种物产'
  return '走到这座驿站踏勘'
}

function targetOf(e: (typeof CODEX_ENTRIES)[number]): CodexTarget {
  return {
    id: e.id, name: e.name, category: e.category,
    rarity: e.rarity, need: e.need, how: howOf(e),
  }
}

/** litIds 是外部输入：只认字符串，重复/未知 id 都不影响结果 */
export function nextCodexTargetFromIds(litIds: unknown): CodexTarget | null {
  const seen = new Set(
    Array.isArray(litIds) ? litIds.filter((x): x is string => typeof x === 'string') : [],
  )
  let best: (typeof CODEX_ENTRIES)[number] | null = null
  for (const e of CODEX_ENTRIES) {
    if (seen.has(e.id)) continue
    if (!best || e.need < best.need) best = e
  }
  return best ? targetOf(best) : null
}

/** 输入是否是合法的 CodexInput。与 codexProgress 的守门同口径 */
function valid(v: unknown): v is CodexInput {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false
  const o = v as Record<string, unknown>
  if (!Number.isFinite(o.level)) return false
  if (!o.stats || typeof o.stats !== 'object' || Array.isArray(o.stats)) return false
  const s = o.stats as Record<string, unknown>
  if (!Number.isFinite(s.kills) || !Number.isFinite(s.elites)) return false
  if (!Array.isArray(o.inventory)) return false
  if (!o.equipped || typeof o.equipped !== 'object' || Array.isArray(o.equipped)) return false
  return Array.isArray(o.visited)
}

export function nextCodexTarget(input: CodexInput | null | undefined): CodexTarget | null {
  if (!valid(input)) return null
  return nextCodexTargetFromIds(codexProgress(input).litIds)
}

/** 把目标写成一行提示。没有目标时给空串，调用方据此不画这一行 */
export function codexHintTextOf(target: CodexTarget | null | undefined): string {
  if (!target || typeof target !== 'object') return ''
  return `下一步：点亮「${target.name}」—— ${target.how}`
}

export function codexHintText(input: CodexInput | null | undefined): string {
  return codexHintTextOf(nextCodexTarget(input))
}
