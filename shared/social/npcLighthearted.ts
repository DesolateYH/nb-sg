/**
 * NPC 轻松 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Lighthearted {
  text: string
  level: number
}

export const LIGHTHEARTEDS: Record<string, Lighthearted> = {
  huolang: { text: '边理货边哼歌。', level: 9 },
  tiejiang: { text: '炉边也开玩笑。', level: 6 },
  xuanshangpai: { text: '告示念得像说书。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Lighthearted | null => {
  if (!isNpc(id) || !LIGHTHEARTEDS[id]) return null
  return { ...LIGHTHEARTEDS[id] }
}

/** 轻松（副本），未知给 null */
export function lightheartedOf(id: unknown): Lighthearted | null { return find(id) }
/** 文字，未知给空串 */
export function lightheartedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function lightheartedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isLighthearted(id: unknown): boolean { return lightheartedLevel(id) >= 7 }
/** 全部 NPC id */
export function lightheartedIds(): string[] { return Object.keys(LIGHTHEARTEDS) }
