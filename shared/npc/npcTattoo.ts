/**
 * NPC 刺青 —— 身上纹的东西与讲究，纯数据。
 *
 * ⚠ 文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Tattoo {
  id: string
  text: string
}

export const TATTOOS: Record<string, Tattoo[]> = {
  huolang: [],
  tiejiang: [{ id: 'fire', text: '小臂上一团火纹，说是开炉那年刺的。' }],
  xuanshangpai: [],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (t: Tattoo): Tattoo => ({ ...t })

/** 刺青（深副本），未知给空 */
export function tattooOf(id: unknown): Tattoo[] {
  if (!isNpc(id) || !TATTOOS[id]) return []
  return TATTOOS[id].map(copy)
}

/** 一行可读，未知给空串 */
export function tattooLine(id: unknown): string {
  return tattooOf(id).map((t) => t.text).join(' ')
}

/** 某处刺青的讲究，未知给空串 */
export function tattooMeaning(id: unknown, tattooId: unknown): string {
  if (typeof tattooId !== 'string') return ''
  const t = tattooOf(id).find((row) => row.id === tattooId)
  return t ? t.text : ''
}

/** 是否有某处刺青 */
export function hasTattoo(id: unknown, tattooId: unknown): boolean {
  return tattooMeaning(id, tattooId) !== ''
}

/** 全部 NPC id */
export function tattooIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
