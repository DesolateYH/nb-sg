/**
 * NPC 较真 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Scrupulous {
  text: string
  level: number
}

export const SCRUPULOUSSES: Record<string, Scrupulous> = {
  huolang: { text: '一文钱也要算清。', level: 9 },
  tiejiang: { text: '料差一分就退。', level: 8 },
  xuanshangpai: { text: '告示错一字就重贴。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Scrupulous | null => {
  if (!isNpc(id) || !SCRUPULOUSSES[id]) return null
  return { ...SCRUPULOUSSES[id] }
}

/** 较真（副本），未知给 null */
export function scrupulousOf(id: unknown): Scrupulous | null { return find(id) }
/** 文字，未知给空串 */
export function scrupulousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function scrupulousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isScrupulous(id: unknown): boolean { return scrupulousLevel(id) >= 7 }
/** 全部 NPC id */
export function scrupulousIds(): string[] { return Object.keys(SCRUPULOUSSES) }
