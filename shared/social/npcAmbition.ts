/**
 * NPC 野心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Ambition {
  text: string
  level: number
}

export const AMBITIONS: Record<string, Ambition> = {
  huolang: { text: '想把货路开到谷外。', level: 7 },
  tiejiang: { text: '想打一把传世的剑。', level: 8 },
  xuanshangpai: { text: '想把碑上的字全认全。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Ambition | null => {
  if (!isNpc(id) || !AMBITIONS[id]) return null
  return { ...AMBITIONS[id] }
}

/** 野心（副本），未知给 null */
export function ambitionOf(id: unknown): Ambition | null { return find(id) }
/** 文字，未知给空串 */
export function ambitionLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function ambitionLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isAmbitious(id: unknown): boolean { return ambitionLevel(id) >= 7 }
/** 全部 NPC id */
export function ambitionIds(): string[] { return Object.keys(AMBITIONS) }
