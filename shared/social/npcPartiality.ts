/**
 * NPC 偏心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Partiality {
  text: string
  level: number
}

export const PARTIALITIES: Record<string, Partiality> = {
  huolang: { text: '熟客总有折扣。', level: 7 },
  tiejiang: { text: '看顺眼就多聊两句。', level: 5 },
  xuanshangpai: { text: '告示先念给熟人听。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Partiality | null => {
  if (!isNpc(id) || !PARTIALITIES[id]) return null
  return { ...PARTIALITIES[id] }
}

/** 偏心（副本），未知给 null */
export function partialityOf(id: unknown): Partiality | null { return find(id) }
/** 文字，未知给空串 */
export function partialityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function partialityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPartial(id: unknown): boolean { return partialityLevel(id) >= 6 }
/** 全部 NPC id */
export function partialityIds(): string[] { return Object.keys(PARTIALITIES) }
