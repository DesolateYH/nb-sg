/**
 * NPC 消极 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Passive {
  text: string
  level: number
}

export const PASSIVES: Record<string, Passive> = {
  huolang: { text: '等人上门。', level: 8 },
  tiejiang: { text: '火灭了才添柴。', level: 9 },
  xuanshangpai: { text: '告示掉了才补。', level: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Passive | null => {
  if (!isNpc(id) || !PASSIVES[id]) return null
  return { ...PASSIVES[id] }
}

/** 消极（副本），未知给 null */
export function passiveOf(id: unknown): Passive | null { return find(id) }
/** 文字，未知给空串 */
export function passiveLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function passiveLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPassive(id: unknown): boolean { return passiveLevel(id) >= 6 }
/** 全部 NPC id */
export function passiveIds(): string[] { return Object.keys(PASSIVES) }
