/**
 * NPC 社交总览 —— 把交谈、赠礼与声望汇成一个人对每个 NPC 的关系读数，纯数据。
 *
 * ⚠ 换算口径 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SocialState {
  talks: Record<string, number>
  rep: number
  gifts: Record<string, number>
}

export interface SocialSummary {
  id: string
  score: number
  tier: string
}

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

const clean = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 某 NPC 的社交分数 */
export function summaryScore(state: SocialState | null | undefined, id: unknown): number {
  if (!KNOWN.has(id as string)) return 0
  if (!state || typeof state !== 'object') return 0
  const talks = clean(state.talks && state.talks[id as string])
  const gifts = clean(state.gifts && state.gifts[id as string])
  const rep = clean(state.rep)
  return talks * 2 + gifts * 5 + Math.floor(rep / 10)
}

/** 分数对应的关系档 */
const tierFor = (score: number): string =>
  score >= 30 ? 'trusted' : score >= 12 ? 'known' : 'stranger'

/** 总览（副本），未知给 null */
export function socialSummary(state: SocialState | null | undefined, id: unknown): SocialSummary | null {
  if (!KNOWN.has(id as string)) return null
  const score = summaryScore(state, id)
  return { id: id as string, score, tier: tierFor(score) }
}

/** 关系档，未知给空串 */
export function summaryTier(state: SocialState | null | undefined, id: unknown): string {
  const s = socialSummary(state, id)
  return s ? s.tier : ''
}

/** 一行可读，未知给空串 */
export function summaryLine(state: SocialState | null | undefined, id: unknown): string {
  const s = socialSummary(state, id)
  return s ? `${s.id}：${s.tier}（${s.score}）` : ''
}

/** 全部 NPC id（副本） */
export function summaryIds(): string[] {
  return IDS.slice()
}
