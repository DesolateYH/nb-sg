/**
 * NPC 自尊心 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface PrideHurt {
  text: string
  level: number
}

export const PRIDEHURTS: Record<string, PrideHurt> = {
  huolang: { text: '价被压得太狠就不卖。', level: 9 },
  tiejiang: { text: '料被说差就停锤。', level: 8 },
  xuanshangpai: { text: '告示被人改过就重贴。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): PrideHurt | null => {
  if (!isNpc(id) || !PRIDEHURTS[id]) return null
  return { ...PRIDEHURTS[id] }
}

/** 自尊心（副本），未知给 null */
export function prideHurtOf(id: unknown): PrideHurt | null { return find(id) }
/** 文字，未知给空串 */
export function prideHurtLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function prideHurtLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isProudHurt(id: unknown): boolean { return prideHurtLevel(id) >= 7 }
/** 全部 NPC id */
export function prideHurtIds(): string[] { return Object.keys(PRIDEHURTS) }
