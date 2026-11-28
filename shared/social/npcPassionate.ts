/**
 * NPC 热烈 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Passionate {
  text: string
  level: number
}

export const PASSIONATES: Record<string, Passionate> = {
  huolang: { text: '一提货就眉飞色舞。', level: 8 },
  tiejiang: { text: '炉火一旺就唱。', level: 5 },
  xuanshangpai: { text: '告示念得热血沸腾。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Passionate | null => {
  if (!isNpc(id) || !PASSIONATES[id]) return null
  return { ...PASSIONATES[id] }
}

/** 热烈（副本），未知给 null */
export function passionateOf(id: unknown): Passionate | null { return find(id) }
/** 文字，未知给空串 */
export function passionateLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function passionateLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPassionate(id: unknown): boolean { return passionateLevel(id) >= 6 }
/** 全部 NPC id */
export function passionateIds(): string[] { return Object.keys(PASSIONATES) }
