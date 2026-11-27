/**
 * NPC 敏感 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Sensitivity {
  text: string
  level: number
}

export const SENSITIVITIES: Record<string, Sensitivity> = {
  huolang: { text: '一句玩笑就往心里去。', level: 9 },
  tiejiang: { text: '炉温差一点就皱眉。', level: 6 },
  xuanshangpai: { text: '告示写错一字就改。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Sensitivity | null => {
  if (!isNpc(id) || !SENSITIVITIES[id]) return null
  return { ...SENSITIVITIES[id] }
}

/** 敏感（副本），未知给 null */
export function sensitivityOf(id: unknown): Sensitivity | null { return find(id) }
/** 文字，未知给空串 */
export function sensitivityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function sensitivityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isSensitive(id: unknown): boolean { return sensitivityLevel(id) >= 7 }
/** 全部 NPC id */
export function sensitivityIds(): string[] { return Object.keys(SENSITIVITIES) }
