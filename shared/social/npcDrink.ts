/**
 * NPC 酒水偏好 —— 平常喝什么、酒量如何，纯数据。
 *
 * ⚠ 文案与酒量 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Drink {
  text: string
  strength: number
}

export const DRINKS: Record<string, Drink> = {
  huolang: { text: '温一壶淡酒', strength: 3 },
  tiejiang: { text: '烈酒，一口闷', strength: 8 },
  xuanshangpai: { text: '不沾酒，只喝茶', strength: 0 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Drink | null => {
  if (!isNpc(id) || !DRINKS[id]) return null
  return { ...DRINKS[id] }
}

/** 酒水偏好（副本），未知给 null */
export function drinkOf(id: unknown): Drink | null {
  return find(id)
}

/** 酒水文字，未知给空串 */
export function drinkLine(id: unknown): string {
  const d = find(id)
  return d ? d.text : ''
}

/** 酒量，未知给 0 */
export function drinkStrength(id: unknown): number {
  const d = find(id)
  return d ? d.strength : 0
}

/** 是否海量（>=6） */
export function isHeavyDrinker(id: unknown): boolean {
  return drinkStrength(id) >= 6
}

/** 全部 NPC id */
export function drinkIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
