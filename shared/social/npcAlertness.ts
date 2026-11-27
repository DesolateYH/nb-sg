/**
 * NPC 警觉 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Alertness {
  text: string
  level: number
}

export const ALERTNESSES: Record<string, Alertness> = {
  huolang: { text: '听见脚步就抬头。', level: 9 },
  tiejiang: { text: '锤声一停就望向谷口。', level: 6 },
  xuanshangpai: { text: '告示一响就停手。', level: 7 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Alertness | null => {
  if (!isNpc(id) || !ALERTNESSES[id]) return null
  return { ...ALERTNESSES[id] }
}

/** 警觉（副本），未知给 null */
export function alertnessOf(id: unknown): Alertness | null { return find(id) }
/** 文字，未知给空串 */
export function alertnessLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function alertnessLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isAlert(id: unknown): boolean { return alertnessLevel(id) >= 7 }
/** 全部 NPC id */
export function alertnessIds(): string[] { return Object.keys(ALERTNESSES) }
