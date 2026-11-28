/**
 * NPC 理想主义 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Idealistic {
  text: string
  level: number
}

export const IDEALISTICS: Record<string, Idealistic> = {
  huolang: { text: '信手艺总有出头日。', level: 8 },
  tiejiang: { text: '信好铁总有人识。', level: 5 },
  xuanshangpai: { text: '信告示总有公道。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Idealistic | null => {
  if (!isNpc(id) || !IDEALISTICS[id]) return null
  return { ...IDEALISTICS[id] }
}

/** 理想主义（副本），未知给 null */
export function idealisticOf(id: unknown): Idealistic | null { return find(id) }
/** 文字，未知给空串 */
export function idealisticLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function idealisticLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isIdealistic(id: unknown): boolean { return idealisticLevel(id) >= 6 }
/** 全部 NPC id */
export function idealisticIds(): string[] { return Object.keys(IDEALISTICS) }
