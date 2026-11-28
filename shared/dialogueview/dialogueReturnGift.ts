/**
 * NPC 回访礼 —— 久别重逢时带的那份心意，纯数据。
 *
 * ⚠ 文案与价值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ReturnGift {
  text: string
  value: number
}

export const RETURN_GIFTS: Record<string, ReturnGift> = {
  huolang: { text: '一路带来的南边干货。', value: 5 },
  tiejiang: { text: '一块难得的精铁。', value: 9 },
  xuanshangpai: { text: '替他抄的一卷碑文。', value: 4 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): ReturnGift | null => {
  if (!isNpc(id) || !RETURN_GIFTS[id]) return null
  return { ...RETURN_GIFTS[id] }
}

/** 回访礼（副本），未知给 null */
export function returnGiftOf(id: unknown): ReturnGift | null {
  return find(id)
}

/** 礼物文字，未知给空串 */
export function returnGiftLine(id: unknown): string {
  const g = find(id)
  return g ? g.text : ''
}

/** 礼物价值，未知给 0 */
export function returnGiftValue(id: unknown): number {
  const g = find(id)
  return g ? g.value : 0
}

/** 是否贵重临别礼（>=8） */
export function isPartingGift(id: unknown): boolean {
  return returnGiftValue(id) >= 8
}

/** 全部 NPC id */
export function returnGiftIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
