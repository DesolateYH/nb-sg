/**
 * NPC 打破沉默 —— 冷场时谁先开口，纯数据。
 *
 * ⚠ 文案与主动度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface SilenceBreak {
  text: string
  chance: number
}

export const BREAKS: Record<string, SilenceBreak> = {
  huolang: { text: '那个……今天的笋挺新鲜。', chance: 8 },
  tiejiang: { text: '（继续敲铁，不说话）', chance: 1 },
  xuanshangpai: { text: '嗐，我多嘴了。', chance: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): SilenceBreak | null => {
  if (!isNpc(id) || !BREAKS[id]) return null
  return { ...BREAKS[id] }
}

/** 打破沉默的话（副本），未知给 null */
export function breakOf(id: unknown): SilenceBreak | null {
  return find(id)
}

/** 文字，未知给空串 */
export function breakLine(id: unknown): string {
  const v = find(id)
  return v ? v.text : ''
}

/** 主动开口程度，未知给 0 */
export function breakChance(id: unknown): number {
  const v = find(id)
  return v ? v.chance : 0
}

/** 是否容易冷场（<=2） */
export function isAwkward(id: unknown): boolean {
  const v = breakChance(id)
  return v > 0 && v <= 2
}

/** 全部 NPC id */
export function breakIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
