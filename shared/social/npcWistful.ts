/**
 * NPC 怅惘 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Wistful {
  text: string
  level: number
}

export const WISTFULS: Record<string, Wistful> = {
  huolang: { text: '望着旧路发呆。', level: 9 },
  tiejiang: { text: '炉边想起旧人。', level: 8 },
  xuanshangpai: { text: '碑上的字看了又叹。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Wistful | null => {
  if (!isNpc(id) || !WISTFULS[id]) return null
  return { ...WISTFULS[id] }
}

/** 怅惘（副本），未知给 null */
export function wistfulOf(id: unknown): Wistful | null { return find(id) }
/** 文字，未知给空串 */
export function wistfulLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function wistfulLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isWistful(id: unknown): boolean { return wistfulLevel(id) >= 7 }
/** 全部 NPC id */
export function wistfulIds(): string[] { return Object.keys(WISTFULS) }
