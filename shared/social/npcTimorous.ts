/**
 * NPC 畏缩 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Timorous {
  text: string
  level: number
}

export const TIMOROUSSES: Record<string, Timorous> = {
  huolang: { text: '听到动静就缩。', level: 8 },
  tiejiang: { text: '重活往后躲。', level: 9 },
  xuanshangpai: { text: '夜路不敢走。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Timorous | null => {
  if (!isNpc(id) || !TIMOROUSSES[id]) return null
  return { ...TIMOROUSSES[id] }
}

/** 畏缩（副本），未知给 null */
export function timorousOf(id: unknown): Timorous | null { return find(id) }
/** 文字，未知给空串 */
export function timorousLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function timorousLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isTimorous(id: unknown): boolean { return timorousLevel(id) >= 6 }
/** 全部 NPC id */
export function timorousIds(): string[] { return Object.keys(TIMOROUSSES) }
