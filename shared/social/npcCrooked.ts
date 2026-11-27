/**
 * NPC 奸诈 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Crooked {
  text: string
  level: number
}

export const CROOKEDS: Record<string, Crooked> = {
  huolang: { text: '以次充好还笑。', level: 8 },
  tiejiang: { text: '料上做手脚。', level: 9 },
  xuanshangpai: { text: '告示挑好听的念。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Crooked | null => {
  if (!isNpc(id) || !CROOKEDS[id]) return null
  return { ...CROOKEDS[id] }
}

/** 奸诈（副本），未知给 null */
export function crookedOf(id: unknown): Crooked | null { return find(id) }
/** 文字，未知给空串 */
export function crookedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function crookedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCrooked(id: unknown): boolean { return crookedLevel(id) >= 6 }
/** 全部 NPC id */
export function crookedIds(): string[] { return Object.keys(CROOKEDS) }
