/**
 * NPC 自卑 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Insecure {
  text: string
  level: number
}

export const INSECURES: Record<string, Insecure> = {
  huolang: { text: '怕人嫌货贵。', level: 8 },
  tiejiang: { text: '怕料被打坏。', level: 7 },
  xuanshangpai: { text: '怕告示接不好。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Insecure | null => {
  if (!isNpc(id) || !INSECURES[id]) return null
  return { ...INSECURES[id] }
}

/** 自卑（副本），未知给 null */
export function insecureOf(id: unknown): Insecure | null { return find(id) }
/** 文字，未知给空串 */
export function insecureLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function insecureLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isInsecure(id: unknown): boolean { return insecureLevel(id) >= 6 }
/** 全部 NPC id */
export function insecureIds(): string[] { return Object.keys(INSECURES) }
