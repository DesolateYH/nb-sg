/**
 * NPC 对话停顿 —— 说话中间歇一下的地方，纯数据。
 *
 * ⚠ 停顿与文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Pause {
  text: string
  ticks: number
}

export const PAUSES: Record<string, Pause> = {
  huolang: { text: '数了数零钱才接话。', ticks: 20 },
  tiejiang: { text: '锤子落下才开口。', ticks: 40 },
  xuanshangpai: { text: '翻了翻告示。', ticks: 30 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Pause | null => {
  if (!isNpc(id) || !PAUSES[id]) return null
  return { ...PAUSES[id] }
}

/** 停顿（副本），未知给 null */
export function pauseOf(id: unknown): Pause | null {
  return find(id)
}

/** 停顿 tick，未知给 0 */
export function pauseTicks(id: unknown): number {
  const p = find(id)
  return p ? p.ticks : 0
}

/** 是否长停顿（>=30） */
export function isLongPause(id: unknown): boolean {
  return pauseTicks(id) >= 30
}

/** 全部 NPC id */
export function pauseIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function pauseLine(id: unknown): string {
  const p = find(id)
  return p ? `${p.text}（${p.ticks} tick）` : ''
}
