/**
 * NPC 莽撞 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface RecklessCare {
  text: string
  level: number
}

export const RECKLESSCARES: Record<string, RecklessCare> = {
  huolang: { text: '不看路就挑货走。', level: 9 },
  tiejiang: { text: '不试料就下锤。', level: 8 },
  xuanshangpai: { text: '告示没看就接。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): RecklessCare | null => {
  if (!isNpc(id) || !RECKLESSCARES[id]) return null
  return { ...RECKLESSCARES[id] }
}

/** 莽撞（副本），未知给 null */
export function recklessCareOf(id: unknown): RecklessCare | null { return find(id) }
/** 文字，未知给空串 */
export function recklessCareLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function recklessCareLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isRecklessCare(id: unknown): boolean { return recklessCareLevel(id) >= 7 }
/** 全部 NPC id */
export function recklessCareIds(): string[] { return Object.keys(RECKLESSCARES) }
