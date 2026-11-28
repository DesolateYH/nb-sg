/**
 * NPC 没良心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Unscrupulous {
  text: string
  level: number
}

export const UNSCRUPULOUSSES: Record<string, Unscrupulous> = {
  huolang: { text: '多收了也不退。', level: 8 },
  tiejiang: { text: '料有暗伤照卖。', level: 9 },
  xuanshangpai: { text: '告示写错也不改。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Unscrupulous | null => {
  if (!isNpc(id) || !UNSCRUPULOUSSES[id]) return null
  return { ...UNSCRUPULOUSSES[id] }
}

/** 没良心（副本），未知给 null */
export function unscrupulousOf(id: unknown): Unscrupulous | null { return find(id) }
/** 文字，未知给空串 */
export function unscrupulousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function unscrupulousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isUnscrupulous(id: unknown): boolean { return unscrupulousLevel(id) >= 6 }
/** 全部 NPC id */
export function unscrupulousIds(): string[] { return Object.keys(UNSCRUPULOUSSES) }
