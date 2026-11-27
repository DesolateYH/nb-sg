/**
 * NPC 刚毅 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Intrepid {
  text: string
  level: number
}

export const INTREPIDS: Record<string, Intrepid> = {
  huolang: { text: '险路也敢闯。', level: 9 },
  tiejiang: { text: '重活抢着干。', level: 8 },
  xuanshangpai: { text: '夜路一个人走。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Intrepid | null => {
  if (!isNpc(id) || !INTREPIDS[id]) return null
  return { ...INTREPIDS[id] }
}

/** 刚毅（副本），未知给 null */
export function intrepidOf(id: unknown): Intrepid | null { return find(id) }
/** 文字，未知给空串 */
export function intrepidLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function intrepidLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isIntrepid(id: unknown): boolean { return intrepidLevel(id) >= 7 }
/** 全部 NPC id */
export function intrepidIds(): string[] { return Object.keys(INTREPIDS) }
