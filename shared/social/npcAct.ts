/**
 * NPC 实干 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Act {
  text: string
  level: number
}

export const ACTS: Record<string, Act> = {
  huolang: { text: '说做就做。', level: 9 },
  tiejiang: { text: '话少活多。', level: 8 },
  xuanshangpai: { text: '告示写完就去贴。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Act | null => {
  if (!isNpc(id) || !ACTS[id]) return null
  return { ...ACTS[id] }
}

/** 实干（副本），未知给 null */
export function actOf(id: unknown): Act | null { return find(id) }
/** 文字，未知给空串 */
export function actLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function actLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isAct(id: unknown): boolean { return actLevel(id) >= 7 }
/** 全部 NPC id */
export function actIds(): string[] { return Object.keys(ACTS) }
