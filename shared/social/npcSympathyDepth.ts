/**
 * NPC 共情深度 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SympathyDepth {
  text: string
  level: number
}

export const SYMPATHYDEPTHS: Record<string, SympathyDepth> = {
  huolang: { text: '听你叹气就跟着沉默。', level: 9 },
  tiejiang: { text: '看你皱眉就放下锤。', level: 6 },
  xuanshangpai: { text: '念到难处就停一停。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): SympathyDepth | null => {
  if (!isNpc(id) || !SYMPATHYDEPTHS[id]) return null
  return { ...SYMPATHYDEPTHS[id] }
}

/** 共情深度（副本），未知给 null */
export function sympathyDepthOf(id: unknown): SympathyDepth | null { return find(id) }
/** 文字，未知给空串 */
export function sympathyDepthLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function sympathyDepthLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isDeeplyEmpathetic(id: unknown): boolean { return sympathyDepthLevel(id) >= 7 }
/** 全部 NPC id */
export function sympathyDepthIds(): string[] { return Object.keys(SYMPATHYDEPTHS) }
