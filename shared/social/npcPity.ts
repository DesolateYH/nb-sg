/**
 * NPC 怜悯 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Pity {
  text: string
  level: number
}

export const PITIES: Record<string, Pity> = {
  huolang: { text: '摇摇头，递了瓶药。', level: 5 },
  tiejiang: { text: '继续打铁。', level: 1 },
  xuanshangpai: { text: '多念了一句当心。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Pity | null => {
  if (!isNpc(id) || !PITIES[id]) return null
  return { ...PITIES[id] }
}

/** 怜悯（副本），未知给 null */
export function pityOf(id: unknown): Pity | null { return find(id) }
/** 文字，未知给空串 */
export function pityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function pityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPitying(id: unknown): boolean { return pityLevel(id) >= 6 }
/** 全部 NPC id */
export function pityIds(): string[] { return Object.keys(PITIES) }
