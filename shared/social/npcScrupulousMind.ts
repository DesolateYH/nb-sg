/**
 * NPC 拘泥 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ScrupulousMind {
  text: string
  level: number
}

export const SCRUPULOUSMINDS: Record<string, ScrupulousMind> = {
  huolang: { text: '一丝一毫都不差。', level: 9 },
  tiejiang: { text: '炉温差一点就重来。', level: 8 },
  xuanshangpai: { text: '告示错一笔就重写。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): ScrupulousMind | null => {
  if (!isNpc(id) || !SCRUPULOUSMINDS[id]) return null
  return { ...SCRUPULOUSMINDS[id] }
}

/** 拘泥（副本），未知给 null */
export function scrupulousMindOf(id: unknown): ScrupulousMind | null { return find(id) }
/** 文字，未知给空串 */
export function scrupulousMindLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function scrupulousMindLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isScrupulousMind(id: unknown): boolean { return scrupulousMindLevel(id) >= 7 }
/** 全部 NPC id */
export function scrupulousMindIds(): string[] { return Object.keys(SCRUPULOUSMINDS) }
