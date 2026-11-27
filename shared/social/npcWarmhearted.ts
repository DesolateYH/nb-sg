/**
 * NPC 热心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Warmhearted {
  text: string
  level: number
}

export const WARMHEARTEDS: Record<string, Warmhearted> = {
  huolang: { text: '见谁有难都搭把手。', level: 9 },
  tiejiang: { text: '学徒病了替他看炉。', level: 6 },
  xuanshangpai: { text: '告示上的事主动帮忙。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Warmhearted | null => {
  if (!isNpc(id) || !WARMHEARTEDS[id]) return null
  return { ...WARMHEARTEDS[id] }
}

/** 热心（副本），未知给 null */
export function warmheartedOf(id: unknown): Warmhearted | null { return find(id) }
/** 文字，未知给空串 */
export function warmheartedLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function warmheartedLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isWarmhearted(id: unknown): boolean { return warmheartedLevel(id) >= 7 }
/** 全部 NPC id */
export function warmheartedIds(): string[] { return Object.keys(WARMHEARTEDS) }
