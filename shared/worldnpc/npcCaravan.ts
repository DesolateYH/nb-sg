/**
 * NPC 商队随行 —— 每季跟哪支商队走，同伴从 NPC 档案守门。
 *
 * ⚠ 同伴分配 demo 自创。纯数据、不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = new Set<string>(NPC_PROFILES.map((p) => p.id))
const SEASONS = new Set<string>(['spring', 'summer', 'autumn', 'winter'])

export const CARAVANS: Record<string, string[]> = {
  spring: ['huolang', 'xuanshangpai'],
  summer: ['huolang', 'tiejiang'],
  autumn: ['tiejiang', 'xuanshangpai'],
  winter: ['huolang', 'tiejiang', 'xuanshangpai'],
}

const isSeason = (v: unknown): v is string => typeof v === 'string' && SEASONS.has(v)

/** 某季的商队成员（副本） */
export function caravanOf(season: unknown): string[] {
  if (!isSeason(season) || !CARAVANS[season]) return []
  return CARAVANS[season].filter((id) => IDS.has(id)).slice()
}

/** 某 NPC 是否在该季商队中 */
export function isInCaravan(season: unknown, id: unknown): boolean {
  if (typeof id !== 'string') return false
  return caravanOf(season).includes(id)
}

/** 商队人数 */
export function caravanCount(season: unknown): number {
  return caravanOf(season).length
}

/** 商队成员 id 列表（同 caravanOf） */
export function caravanNames(season: unknown): string[] {
  return caravanOf(season)
}

/** 一行可读，未知给空串 */
export function caravanLine(season: unknown): string {
  const members = caravanOf(season)
  return members.length ? `${season}商队：${members.join('、')}` : ''
}
