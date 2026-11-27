/**
 * NPC 足智多谋 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ResourcefulMind {
  text: string
  level: number
}

export const RESOURCEFULMINDS: Record<string, ResourcefulMind> = {
  huolang: { text: '一点就透。', level: 9 },
  tiejiang: { text: '看一眼就知道怎么改。', level: 7 },
  xuanshangpai: { text: '告示没念完就猜到下文。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): ResourcefulMind | null => {
  if (!isNpc(id) || !RESOURCEFULMINDS[id]) return null
  return { ...RESOURCEFULMINDS[id] }
}

/** 足智多谋（副本），未知给 null */
export function resourcefulMindOf(id: unknown): ResourcefulMind | null { return find(id) }
/** 文字，未知给空串 */
export function resourcefulMindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function resourcefulMindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isResourcefulMind(id: unknown): boolean { return resourcefulMindLevel(id) >= 7 }
/** 全部 NPC id */
export function resourcefulMindIds(): string[] { return Object.keys(RESOURCEFULMINDS) }
