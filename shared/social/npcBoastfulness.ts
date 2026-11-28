/**
 * NPC 吹嘘 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Boastfulness {
  text: string
  level: number
}

export const BOASTFULNESSES: Record<string, Boastfulness> = {
  huolang: { text: '把一趟货说成三趟。', level: 9 },
  tiejiang: { text: '把一块铁说成神兵。', level: 8 },
  xuanshangpai: { text: '把认得的字说成全认得。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Boastfulness | null => {
  if (!isNpc(id) || !BOASTFULNESSES[id]) return null
  return { ...BOASTFULNESSES[id] }
}

/** 吹嘘（副本），未知给 null */
export function boastfulnessOf(id: unknown): Boastfulness | null { return find(id) }
/** 文字，未知给空串 */
export function boastfulnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function boastfulnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isBoastful(id: unknown): boolean { return boastfulnessLevel(id) >= 7 }
/** 全部 NPC id */
export function boastfulnessIds(): string[] { return Object.keys(BOASTFULNESSES) }
