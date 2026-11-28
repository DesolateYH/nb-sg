/**
 * NPC 庄重 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Gravity {
  text: string
  level: number
}

export const GRAVITIES: Record<string, Gravity> = {
  huolang: { text: '说话不轻不重。', level: 6 },
  tiejiang: { text: '炉前从不嬉笑。', level: 9 },
  xuanshangpai: { text: '念碑文时整衣冠。', level: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Gravity | null => {
  if (!isNpc(id) || !GRAVITIES[id]) return null
  return { ...GRAVITIES[id] }
}

/** 庄重（副本），未知给 null */
export function gravityOf(id: unknown): Gravity | null { return find(id) }
/** 文字，未知给空串 */
export function gravityLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function gravityLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isGraveType(id: unknown): boolean { return gravityLevel(id) >= 7 }
/** 全部 NPC id */
export function gravityIds(): string[] { return Object.keys(GRAVITIES) }
