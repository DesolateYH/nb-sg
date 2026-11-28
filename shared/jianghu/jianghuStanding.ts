/**
 * 门派声望立场 —— 玩家在某门派眼里的地位，由外部声望值派生五档。
 *
 * 门派 id 从 npcSect 的名录守门；纯数据、不进协议存档。档位门槛 demo 自创。
 */
import { SECTS } from '../npc/npcSect'

export interface StandingTier {
  id: string
  label: string
  min: number
}

export const STANDING_TIERS: readonly StandingTier[] = [
  { id: 'hostile', label: '敌对', min: -100 },
  { id: 'wary', label: '戒备', min: -50 },
  { id: 'neutral', label: '中立', min: -1 },
  { id: 'friendly', label: '友善', min: 30 },
  { id: 'revered', label: '崇敬', min: 80 },
] as const

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)

const clean = (rep: number): number =>
  Number.isFinite(rep) && Number.isInteger(rep) ? rep : 0

/** 声望落在哪档；坏声望退到中立档 */
export function standingOf(sectId: unknown, rep: number): string {
  if (!isSect(sectId)) return ''
  const r = clean(rep)
  // 初值取最低档：低于所有门槛时归敌对，不回落到中立
  let tier = STANDING_TIERS[0]
  for (const t of STANDING_TIERS) if (r >= t.min) tier = t
  return tier.id
}

/** 该档起点声望，未知档给 0 */
export function repForTier(tierId: unknown): number {
  if (typeof tierId !== 'string') return 0
  const t = STANDING_TIERS.find((row) => row.id === tierId)
  return t ? t.min : 0
}

/** 是否友善或崇敬 */
export function isFriendly(sectId: unknown, rep: number): boolean {
  const tier = standingOf(sectId, rep)
  return tier === 'friendly' || tier === 'revered'
}

/** 一行可读，未知门派给空串 */
export function standingLine(sectId: unknown, rep: number): string {
  const tier = standingOf(sectId, rep)
  if (!tier) return ''
  const t = STANDING_TIERS.find((row) => row.id === tier)!
  return `${sectId}：${t.label}（声望 ${clean(rep)}）`
}
