/**
 * NPC 赠礼场合 —— 什么由头收礼最合适，纯数据。
 *
 * ⚠ 场合与加成 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Occasion {
  text: string
  bonus: number
}

export const OCCASIONS: Record<string, Occasion> = {
  huolang: { text: '开市第一天', bonus: 2 },
  tiejiang: { text: '新炉开火', bonus: 3 },
  xuanshangpai: { text: '告示换新', bonus: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Occasion | null => {
  if (!isNpc(id) || !OCCASIONS[id]) return null
  return { ...OCCASIONS[id] }
}

/** 场合（副本），未知给 null */
export function occasionOf(id: unknown): Occasion | null {
  return find(id)
}

/** 场合文字，未知给空串 */
export function occasionLine(id: unknown): string {
  const o = find(id)
  return o ? o.text : ''
}

/** 场合加成，未知给 0 */
export function occasionBonus(id: unknown): number {
  const o = find(id)
  return o ? o.bonus : 0
}

/** 是否喜庆场合（>=2） */
export function isCelebration(id: unknown): boolean {
  return occasionBonus(id) >= 2
}

/** 全部 NPC id */
export function occasionIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
