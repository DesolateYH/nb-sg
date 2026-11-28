/**
 * NPC 嫉妒反应 —— 看见你跟别人亲近时的酸意，纯数据。
 *
 * ⚠ 反应与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Jealousy {
  text: string
  level: number
}

export const JEALOUSIES: Record<string, Jealousy> = {
  huolang: { text: '嘴上说没事，秤却拿反了。', level: 3 },
  tiejiang: { text: '锤子敲得比平时响。', level: 2 },
  xuanshangpai: { text: '把告示翻得哗哗响。', level: 6 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Jealousy | null => {
  if (!isNpc(id) || !JEALOUSIES[id]) return null
  return { ...JEALOUSIES[id] }
}

/** 嫉妒反应（副本），未知给 null */
export function jealousyOf(id: unknown): Jealousy | null {
  return find(id)
}

/** 嫉妒程度，未知给 0 */
export function jealousyLevel(id: unknown): number {
  const j = find(id)
  return j ? j.level : 0
}

/** 是否明显吃醋（>=5） */
export function isJealous(id: unknown): boolean {
  return jealousyLevel(id) >= 5
}

/** 全部 NPC id */
export function jealousyIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function jealousyLine(id: unknown): string {
  const j = find(id)
  return j ? `${j.text}（${j.level}）` : ''
}
