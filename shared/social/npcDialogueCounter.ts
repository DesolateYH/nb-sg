/**
 * 对话次数统计 —— 每个 NPC 聊过几次，从外部计数派生视图，纯数据。
 *
 * ⚠ 换算口径 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const COUNTER: readonly string[] = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(COUNTER)

const clean = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 某 NPC 的交谈次数，未知 id 给 0 */
export function talksOf(talks: Record<string, number> | null | undefined, id: unknown): number {
  if (!KNOWN.has(id as string) || !talks || typeof talks !== 'object') return 0
  return clean(talks[id as string])
}

/** 全部交谈次数合计 */
export function totalTalks(talks: Record<string, number> | null | undefined): number {
  let sum = 0
  for (const id of COUNTER) sum += talksOf(talks, id)
  return sum
}

/** 聊得最多的 NPC（并列取名录靠前），全空给第一个 */
export function mostTalked(talks: Record<string, number> | null | undefined): string {
  let best = COUNTER[0]
  let bestN = -1
  for (const id of COUNTER) {
    const n = talksOf(talks, id)
    if (n > bestN) { bestN = n; best = id }
  }
  return best
}

/** 计数器 id（副本） */
export function counterIds(): string[] {
  return COUNTER.slice()
}

/** 一行可读，未知给空串 */
export function counterLine(talks: Record<string, number> | null | undefined, id: unknown): string {
  if (!KNOWN.has(id as string)) return ''
  return `${id}：聊过 ${talksOf(talks, id)} 次`
}
