/**
 * NPC 淡漠 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Detachment {
  text: string
  level: number
}

export const DETACHMENTS: Record<string, Detachment> = {
  huolang: { text: '嗯一声就低头。', level: 7 },
  tiejiang: { text: '该打的铁照打。', level: 9 },
  xuanshangpai: { text: '告示念完就搁下。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Detachment | null => {
  if (!isNpc(id) || !DETACHMENTS[id]) return null
  return { ...DETACHMENTS[id] }
}

/** 淡漠（副本），未知给 null */
export function detachmentOf(id: unknown): Detachment | null { return find(id) }
/** 文字，未知给空串 */
export function detachmentLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function detachmentLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isDetached(id: unknown): boolean { return detachmentLevel(id) >= 6 }
/** 全部 NPC id */
export function detachmentIds(): string[] { return Object.keys(DETACHMENTS) }
