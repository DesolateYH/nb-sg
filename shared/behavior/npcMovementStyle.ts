/**
 * NPC 行走风格 —— 走路的架势与快慢，纯数据。
 *
 * ⚠ 风格与步速 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface MoveStyle {
  text: string
  pace: number
}

export const STYLES: Record<string, MoveStyle> = {
  huolang: { text: '挑着担子快步走', pace: 3 },
  tiejiang: { text: '沉稳的大步', pace: 1 },
  xuanshangpai: { text: '背着手慢慢踱', pace: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): MoveStyle | null => {
  if (!isNpc(id) || !STYLES[id]) return null
  return { ...STYLES[id] }
}

/** 行走风格（副本），未知给 null */
export function styleOf(id: unknown): MoveStyle | null {
  return find(id)
}

/** 步速，未知给 0 */
export function paceValue(id: unknown): number {
  const s = find(id)
  return s ? s.pace : 0
}

/** 是否快步（>=3） */
export function isBrisk(id: unknown): boolean {
  return paceValue(id) >= 3
}

/** 全部 NPC id */
export function styleIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function styleLine(id: unknown): string {
  const s = find(id)
  return s ? `${id}：${s.text}` : ''
}
