/**
 * NPC 耐心 —— 听人把话说完的耐性，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Patience {
  text: string
  level: number
}

export const PATIENCES: Record<string, Patience> = {
  huolang: { text: '一边理货一边听。', level: 7 },
  tiejiang: { text: '锤子敲两下就算答了。', level: 3 },
  xuanshangpai: { text: '你还没说完他就插话。', level: 2 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Patience | null => {
  if (!isNpc(id) || !PATIENCES[id]) return null
  return { ...PATIENCES[id] }
}

/** 耐心（副本），未知给 null */
export function patienceOf(id: unknown): Patience | null { return find(id) }
/** 文字，未知给空串 */
export function patienceLine(id: unknown): string { const p = find(id); return p ? p.text : '' }
/** 耐心程度，未知给 0 */
export function patienceLevel(id: unknown): number { const p = find(id); return p ? p.level : 0 }
/** 是否耐心足（>=6） */
export function isPatient(id: unknown): boolean { return patienceLevel(id) >= 6 }
/** 全部 NPC id */
export function patienceIds(): string[] { return NPC_PROFILES.map((p) => p.id) }
