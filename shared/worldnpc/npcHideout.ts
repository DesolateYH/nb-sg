/**
 * NPC 藏身处 —— 每人一处不愿让别人知道的地方，纯数据。
 *
 * ⚠ 地点与缘由 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Hideout {
  place: string
  reason: string
}

export const HIDEOUTS: Record<string, Hideout> = {
  huolang: { place: '谷口旧仓', reason: '藏几箱不愿让人看见的好货。' },
  tiejiang: { place: '崖下半间棚', reason: '放那块没打出去的铁。' },
  xuanshangpai: { place: '碑林后坡', reason: '夜里一个人抄字的地方。' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 藏身处（副本），未知给 null */
export function hideoutOf(id: unknown): Hideout | null {
  if (!isNpc(id) || !HIDEOUTS[id]) return null
  return { ...HIDEOUTS[id] }
}

/** 是否某人的藏身处 */
export function isHideout(id: unknown, place: unknown): boolean {
  const h = hideoutOf(id)
  return !!h && typeof place === 'string' && h.place === place
}

/** 藏身处数量（有则 1） */
export function hideoutCount(id: unknown): number {
  return hideoutOf(id) ? 1 : 0
}

/** 全部藏身地（去重） */
export function hideoutPlaces(): string[] {
  return [...new Set(Object.values(HIDEOUTS).map((h) => h.place))]
}

/** 一行可读，未知给空串 */
export function hideoutLine(id: unknown): string {
  const h = hideoutOf(id)
  return h ? `${h.place}：${h.reason}` : ''
}
