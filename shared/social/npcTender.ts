/**
 * NPC 心软 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Tender {
  text: string
  level: number
}

export const TENDERS: Record<string, Tender> = {
  huolang: { text: '见人可怜就少收钱。', level: 8 },
  tiejiang: { text: '学徒哭了两声就放过。', level: 7 },
  xuanshangpai: { text: '告示有难处就多念两句。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Tender | null => {
  if (!isNpc(id) || !TENDERS[id]) return null
  return { ...TENDERS[id] }
}

/** 心软（副本），未知给 null */
export function tenderOf(id: unknown): Tender | null { return find(id) }
/** 文字，未知给空串 */
export function tenderLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function tenderLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTender(id: unknown): boolean { return tenderLevel(id) >= 6 }
/** 全部 NPC id */
export function tenderIds(): string[] { return Object.keys(TENDERS) }
