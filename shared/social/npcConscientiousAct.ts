/**
 * NPC 尽职 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ConscientiousAct {
  text: string
  level: number
}

export const CONSCIENTIOUSACTS: Record<string, ConscientiousAct> = {
  huolang: { text: '该做的从不拖。', level: 9 },
  tiejiang: { text: '炉子该封就封。', level: 8 },
  xuanshangpai: { text: '告示该换就换。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): ConscientiousAct | null => {
  if (!isNpc(id) || !CONSCIENTIOUSACTS[id]) return null
  return { ...CONSCIENTIOUSACTS[id] }
}

/** 尽职（副本），未知给 null */
export function conscientiousActOf(id: unknown): ConscientiousAct | null { return find(id) }
/** 文字，未知给空串 */
export function conscientiousActLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function conscientiousActLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=7） */
export function isConscientiousAct(id: unknown): boolean { return conscientiousActLevel(id) >= 7 }
/** 全部 NPC id */
export function conscientiousActIds(): string[] { return Object.keys(CONSCIENTIOUSACTS) }
