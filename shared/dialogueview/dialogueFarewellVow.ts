/**
 * NPC 告别誓言 —— 分别时撂下的那句话，纯数据。
 *
 * ⚠ 文案与分量 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Vow {
  text: string
  weight: number
}

export const VOWS: Record<string, Vow> = {
  huolang: { text: '下回给你留好货。', weight: 3 },
  tiejiang: { text: '你的兵刃，我保这辈子顺手。', weight: 7 },
  xuanshangpai: { text: '活着回来再听我念告示。', weight: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Vow | null => {
  if (!isNpc(id) || !VOWS[id]) return null
  return { ...VOWS[id] }
}

/** 告别誓言（副本），未知给 null */
export function vowOf(id: unknown): Vow | null {
  return find(id)
}

/** 誓言文字，未知给空串 */
export function vowLine(id: unknown): string {
  const v = find(id)
  return v ? v.text : ''
}

/** 誓言分量，未知给 0 */
export function vowWeight(id: unknown): number {
  const v = find(id)
  return v ? v.weight : 0
}

/** 是否郑重（>=5） */
export function isSolemn(id: unknown): boolean {
  return vowWeight(id) >= 5
}

/** 全部 NPC id */
export function vowIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
