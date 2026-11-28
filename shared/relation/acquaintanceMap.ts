/**
 * 相识图谱 —— 玩家与各 NPC 的交情强度，从外部交谈次数现算。
 *
 * 纯数据、不进协议存档。换算口径（每次 10 点，封顶 100）demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const ACQUAINTANCE: readonly string[] = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(ACQUAINTANCE)
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const clean = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 玩家与某 NPC 的交情强度，自相识恒为 100 */
export function strengthOf(id: unknown, other: unknown, talks: Record<string, number>): number {
  if (!isNpc(id) || !isNpc(other)) return 0
  if (id === other) return 100
  const t = talks && typeof talks === 'object' ? clean(talks[other]) : 0
  return Math.min(100, t * 10)
}

/** 是否有交情（强度 > 0） */
export function acquaintedWith(id: unknown, other: unknown, talks: Record<string, number>): boolean {
  return strengthOf(id, other, talks) > 0
}

/** 交情最深者的 id，未知给空串 */
export function strongestAcquaintance(id: unknown, talks: Record<string, number>): string {
  if (!isNpc(id)) return ''
  let best = ACQUAINTANCE[0]
  let bestS = -1
  for (const other of ACQUAINTANCE) {
    const s = strengthOf(id, other, talks)
    if (s > bestS) { bestS = s; best = other }
  }
  return best
}

/** 所有 NPC 的交情强度，降序，未知给空数组 */
export function relationDegrees(id: unknown, talks: Record<string, number>): { id: string; strength: number }[] {
  if (!isNpc(id)) return []
  return ACQUAINTANCE.map((other) => ({ id: other, strength: strengthOf(id, other, talks) }))
    .sort((a, b) => b.strength - a.strength || a.id.localeCompare(b.id))
}

/** 一行可读，未知给空串 */
export function mapLine(id: unknown, talks: Record<string, number>): string {
  if (!isNpc(id)) return ''
  return `交情最深：${strongestAcquaintance(id, talks)}`
}
