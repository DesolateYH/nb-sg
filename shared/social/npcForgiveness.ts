/**
 * NPC 宽恕 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Forgiveness {
  text: string
  level: number
}

export const FORGIVENESSES: Record<string, Forgiveness> = {
  huolang: { text: '一笑就翻篇。', level: 8 },
  tiejiang: { text: '放下锤子就算了。', level: 6 },
  xuanshangpai: { text: '告示重新贴好就完了。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Forgiveness | null => {
  if (!isNpc(id) || !FORGIVENESSES[id]) return null
  return { ...FORGIVENESSES[id] }
}

/** 宽恕（副本），未知给 null */
export function forgivenessOf(id: unknown): Forgiveness | null { return find(id) }
/** 文字，未知给空串 */
export function forgivenessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function forgivenessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isForgiving(id: unknown): boolean { return forgivenessLevel(id) >= 6 }
/** 全部 NPC id */
export function forgivenessIds(): string[] { return Object.keys(FORGIVENESSES) }
