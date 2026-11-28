/**
 * NPC 信赖感 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface TrustFeel {
  text: string
  level: number
}

export const TRUSTS: Record<string, TrustFeel> = {
  huolang: { text: '把柜底的好货指给你看。', level: 8 },
  tiejiang: { text: '让你碰了炉子。', level: 9 },
  xuanshangpai: { text: '把碑上的字都念给你听。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): TrustFeel | null => {
  if (!isNpc(id) || !TRUSTS[id]) return null
  return { ...TRUSTS[id] }
}

/** 信赖感（副本），未知给 null */
export function trustOf(id: unknown): TrustFeel | null { return find(id) }
/** 文字，未知给空串 */
export function trustLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function trustLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isTrusting(id: unknown): boolean { return trustLevel(id) >= 7 }
/** 全部 NPC id */
export function trustIds(): string[] { return Object.keys(TRUSTS) }
