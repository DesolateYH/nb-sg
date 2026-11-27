/**
 * NPC 食物偏好 —— 平时爱吃什么，纯数据。
 *
 * ⚠ 文案与口味 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Food {
  text: string
  taste: string
}

export const FOODS: Record<string, Food> = {
  huolang: { text: '笋干就着冷饭', taste: 'sweet' },
  tiejiang: { text: '炉边烤的硬饼', taste: 'salty' },
  xuanshangpai: { text: '一碗清粥', taste: 'plain' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Food | null => {
  if (!isNpc(id) || !FOODS[id]) return null
  return { ...FOODS[id] }
}

/** 食物偏好（副本），未知给 null */
export function foodOf(id: unknown): Food | null {
  return find(id)
}

/** 食物文字，未知给空串 */
export function foodLine(id: unknown): string {
  const f = find(id)
  return f ? f.text : ''
}

/** 口味，未知给空串 */
export function foodTaste(id: unknown): string {
  const f = find(id)
  return f ? f.taste : ''
}

/** 是否嗜甜 */
export function isSweetTooth(id: unknown): boolean {
  return foodTaste(id) === 'sweet'
}

/** 全部 NPC id */
export function foodIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
