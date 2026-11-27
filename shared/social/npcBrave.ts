/**
 * NPC 勇敢 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Brave {
  text: string
  level: number
}

export const BRAVES: Record<string, Brave> = {
  huolang: { text: '敢一个人走夜路。', level: 9 },
  tiejiang: { text: '敢接最远的活。', level: 8 },
  xuanshangpai: { text: '敢在碑林过夜。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Brave | null => {
  if (!isNpc(id) || !BRAVES[id]) return null
  return { ...BRAVES[id] }
}

/** 勇敢（副本），未知给 null */
export function braveOf(id: unknown): Brave | null { return find(id) }
/** 文字，未知给空串 */
export function braveLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function braveLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isBrave(id: unknown): boolean { return braveLevel(id) >= 7 }
/** 全部 NPC id */
export function braveIds(): string[] { return Object.keys(BRAVES) }
