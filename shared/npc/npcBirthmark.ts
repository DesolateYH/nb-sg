/**
 * NPC 胎记 —— 生来带的印记与说法，纯数据。
 *
 * ⚠ 文案与吉凶值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Birthmark {
  id: string
  text: string
  luck: number
}

export const BIRTHMARKS: Record<string, Birthmark[]> = {
  huolang: [],
  tiejiang: [{ id: 'arm', text: '左臂一块红色胎记，相士说主大贵。', luck: 5 }],
  xuanshangpai: [{ id: 'neck', text: '颈后一点黑痣，说是操心命。', luck: -2 }],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (b: Birthmark): Birthmark => ({ ...b })

/** 胎记（深副本），未知给空 */
export function birthmarkOf(id: unknown): Birthmark[] {
  if (!isNpc(id) || !BIRTHMARKS[id]) return []
  return BIRTHMARKS[id].map(copy)
}

/** 一行可读，未知给空串 */
export function birthmarkLine(id: unknown): string {
  return birthmarkOf(id).map((b) => b.text).join(' ')
}

/** 某处胎记的吉凶值，未知给 0 */
export function birthmarkLuck(id: unknown, markId: unknown): number {
  if (typeof markId !== 'string') return 0
  const b = birthmarkOf(id).find((row) => row.id === markId)
  return b ? b.luck : 0
}

/** 是否吉痣 */
export function isLuckyMark(id: unknown, markId: unknown): boolean {
  return birthmarkLuck(id, markId) > 0
}

/** 全部 NPC id */
export function birthmarkIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
