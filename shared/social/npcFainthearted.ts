/**
 * NPC 怯懦 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Fainthearted {
  text: string
  level: number
}

export const FAINTHEARTEDS: Record<string, Fainthearted> = {
  huolang: { text: '夜里不敢出门。', level: 8 },
  tiejiang: { text: '重活不敢接。', level: 9 },
  xuanshangpai: { text: '碑林不敢一个人去。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Fainthearted | null => {
  if (!isNpc(id) || !FAINTHEARTEDS[id]) return null
  return { ...FAINTHEARTEDS[id] }
}

/** 怯懦（副本），未知给 null */
export function faintheartedOf(id: unknown): Fainthearted | null { return find(id) }
/** 文字，未知给空串 */
export function faintheartedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function faintheartedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isFainthearted(id: unknown): boolean { return faintheartedLevel(id) >= 6 }
/** 全部 NPC id */
export function faintheartedIds(): string[] { return Object.keys(FAINTHEARTEDS) }
