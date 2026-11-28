/**
 * NPC 轻蔑 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Contempt {
  text: string
  level: number
}

export const CONTEMPTS: Record<string, Contempt> = {
  huolang: { text: '撇了撇嘴，没接话。', level: 7 },
  tiejiang: { text: '哼了一声就走。', level: 2 },
  xuanshangpai: { text: '把告示往你那边推了推。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Contempt | null => {
  if (!isNpc(id) || !CONTEMPTS[id]) return null
  return { ...CONTEMPTS[id] }
}

/** 轻蔑（副本），未知给 null */
export function contemptOf(id: unknown): Contempt | null { return find(id) }
/** 文字，未知给空串 */
export function contemptLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function contemptLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isContemptuous(id: unknown): boolean { return contemptLevel(id) >= 6 }
/** 全部 NPC id */
export function contemptIds(): string[] { return Object.keys(CONTEMPTS) }
