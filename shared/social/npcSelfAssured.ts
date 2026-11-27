/**
 * NPC 自信 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SelfAssured {
  text: string
  level: number
}

export const SELFASSUREDS: Record<string, SelfAssured> = {
  huolang: { text: '报价从不犹豫。', level: 9 },
  tiejiang: { text: '料一敲就定。', level: 8 },
  xuanshangpai: { text: '告示接了就不慌。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): SelfAssured | null => {
  if (!isNpc(id) || !SELFASSUREDS[id]) return null
  return { ...SELFASSUREDS[id] }
}

/** 自信（副本），未知给 null */
export function selfAssuredOf(id: unknown): SelfAssured | null { return find(id) }
/** 文字，未知给空串 */
export function selfAssuredLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function selfAssuredLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isSelfAssured(id: unknown): boolean { return selfAssuredLevel(id) >= 7 }
/** 全部 NPC id */
export function selfAssuredIds(): string[] { return Object.keys(SELFASSUREDS) }
