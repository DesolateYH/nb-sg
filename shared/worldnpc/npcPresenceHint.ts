/**
 * NPC 在场提示 —— 走近时头顶冒出的那句招呼，纯数据。
 *
 * ⚠ 文案与优先级 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface PresenceHint {
  text: string
  priority: number
}

export const HINTS: Record<string, PresenceHint> = {
  huolang: { text: '按 E 看看新货', priority: 3 },
  tiejiang: { text: '炉子正旺，按 E 打造', priority: 5 },
  xuanshangpai: { text: '告示换了，按 E 查看', priority: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): PresenceHint | null => {
  if (!isNpc(id) || !HINTS[id]) return null
  return { ...HINTS[id] }
}

/** 在场提示（副本），未知给 null */
export function hintOf(id: unknown): PresenceHint | null {
  return find(id)
}

/** 提示文字，未知给空串 */
export function hintLine(id: unknown): string {
  const h = find(id)
  return h ? h.text : ''
}

/** 优先级，未知给 0 */
export function hintPriority(id: unknown): number {
  const h = find(id)
  return h ? h.priority : 0
}

/** 是否紧急提示（>=5） */
export function isUrgentHint(id: unknown): boolean {
  return hintPriority(id) >= 5
}

/** 全部 NPC id */
export function hintIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
