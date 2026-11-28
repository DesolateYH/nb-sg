/**
 * NPC 笨拙 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Awkwardness {
  text: string
  level: number
}

export const AWKWARDNESSES: Record<string, Awkwardness> = {
  huolang: { text: '说话常咬舌头。', level: 7 },
  tiejiang: { text: '锤子砸到手。', level: 8 },
  xuanshangpai: { text: '告示贴倒了一回。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Awkwardness | null => {
  if (!isNpc(id) || !AWKWARDNESSES[id]) return null
  return { ...AWKWARDNESSES[id] }
}

/** 笨拙（副本），未知给 null */
export function awkwardnessOf(id: unknown): Awkwardness | null { return find(id) }
/** 文字，未知给空串 */
export function awkwardnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function awkwardnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isAwkwardType(id: unknown): boolean { return awkwardnessLevel(id) >= 6 }
/** 全部 NPC id */
export function awkwardnessIds(): string[] { return Object.keys(AWKWARDNESSES) }
