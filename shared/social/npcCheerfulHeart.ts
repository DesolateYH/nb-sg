/**
 * NPC 欢欣 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface CheerfulHeart {
  text: string
  level: number
}

export const CHEERFULHEARTS: Record<string, CheerfulHeart> = {
  huolang: { text: '见好货就笑。', level: 8 },
  tiejiang: { text: '炉火旺就哼歌。', level: 7 },
  xuanshangpai: { text: '告示有新就跑着看。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): CheerfulHeart | null => {
  if (!isNpc(id) || !CHEERFULHEARTS[id]) return null
  return { ...CHEERFULHEARTS[id] }
}

/** 欢欣（副本），未知给 null */
export function cheerfulHeartOf(id: unknown): CheerfulHeart | null { return find(id) }
/** 文字，未知给空串 */
export function cheerfulHeartLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function cheerfulHeartLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isCheerfulHeart(id: unknown): boolean { return cheerfulHeartLevel(id) >= 6 }
/** 全部 NPC id */
export function cheerfulHeartIds(): string[] { return Object.keys(CHEERFULHEARTS) }
