/**
 * NPC 仁心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface BenevolentMind {
  text: string
  level: number
}

export const BENEVOLENTMINDS: Record<string, BenevolentMind> = {
  huolang: { text: '总替人着想。', level: 9 },
  tiejiang: { text: '好料先给学徒。', level: 6 },
  xuanshangpai: { text: '告示上的难处主动帮。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): BenevolentMind | null => {
  if (!isNpc(id) || !BENEVOLENTMINDS[id]) return null
  return { ...BENEVOLENTMINDS[id] }
}

/** 仁心（副本），未知给 null */
export function benevolentMindOf(id: unknown): BenevolentMind | null { return find(id) }
/** 文字，未知给空串 */
export function benevolentMindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function benevolentMindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isBenevolentMind(id: unknown): boolean { return benevolentMindLevel(id) >= 7 }
/** 全部 NPC id */
export function benevolentMindIds(): string[] { return Object.keys(BENEVOLENTMINDS) }
