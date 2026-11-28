/**
 * NPC 温和 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface EvenTemper {
  text: string
  level: number
}

export const EVENTEMPERS: Record<string, EvenTemper> = {
  huolang: { text: '怎么说都不恼。', level: 9 },
  tiejiang: { text: '炉温再差也不急。', level: 5 },
  xuanshangpai: { text: '告示被风吹跑也笑一笑。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): EvenTemper | null => {
  if (!isNpc(id) || !EVENTEMPERS[id]) return null
  return { ...EVENTEMPERS[id] }
}

/** 温和（副本），未知给 null */
export function eventemperOf(id: unknown): EvenTemper | null { return find(id) }
/** 文字，未知给空串 */
export function eventemperLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function eventemperLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isEvenTempered(id: unknown): boolean { return eventemperLevel(id) >= 6 }
/** 全部 NPC id */
export function eventemperIds(): string[] { return Object.keys(EVENTEMPERS) }
