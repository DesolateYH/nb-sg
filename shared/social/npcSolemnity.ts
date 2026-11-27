/**
 * NPC 严肃 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Solemnity {
  text: string
  level: number
}

export const SOLEMNITIES: Record<string, Solemnity> = {
  huolang: { text: '谈价时脸一板。', level: 5 },
  tiejiang: { text: '打铁时谁也不理。', level: 9 },
  xuanshangpai: { text: '念碑文时屏住气。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Solemnity | null => {
  if (!isNpc(id) || !SOLEMNITIES[id]) return null
  return { ...SOLEMNITIES[id] }
}

/** 严肃（副本），未知给 null */
export function solemnityOf(id: unknown): Solemnity | null { return find(id) }
/** 文字，未知给空串 */
export function solemnityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function solemnityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isSolemnType(id: unknown): boolean { return solemnityLevel(id) >= 7 }
/** 全部 NPC id */
export function solemnityIds(): string[] { return Object.keys(SOLEMNITIES) }
