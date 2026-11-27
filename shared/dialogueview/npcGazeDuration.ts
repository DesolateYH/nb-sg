/**
 * NPC 目光时长 —— 盯着你看多久才移开，纯数据。
 *
 * ⚠ 文案与时长 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface GazeDuration {
  text: string
  ticks: number
}

export const GAZES: Record<string, GazeDuration> = {
  huolang: { text: '看你两眼就低头理货', ticks: 8 },
  tiejiang: { text: '盯着你从头看到脚', ticks: 35 },
  xuanshangpai: { text: '念完告示才看你', ticks: 20 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): GazeDuration | null => {
  if (!isNpc(id) || !GAZES[id]) return null
  return { ...GAZES[id] }
}

/** 目光时长（副本），未知给 null */
export function gazeDurationOf(id: unknown): GazeDuration | null {
  return find(id)
}

/** 目光文字，未知给空串 */
export function gazeLine(id: unknown): string {
  const g = find(id)
  return g ? g.text : ''
}

/** 时长 tick，未知给 0 */
export function gazeTicks(id: unknown): number {
  const g = find(id)
  return g ? g.ticks : 0
}

/** 是否盯人（>=30） */
export function isPiercing(id: unknown): boolean {
  return gazeTicks(id) >= 30
}

/** 全部 NPC id */
export function gazeIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
