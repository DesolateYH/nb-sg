/**
 * NPC 道歉回应 —— 得罪人之后赔礼，对方肯不肯原谅，纯数据。
 *
 * ⚠ 回应与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Apology {
  text: string
  needFavor: number
}

export const APOLOGIES: Record<string, Apology> = {
  huolang: { text: '算了，下回别再赊账。', needFavor: 5 },
  tiejiang: { text: '哼，拿材料来赔罪。', needFavor: 10 },
  xuanshangpai: { text: '知错就好，下回当心。', needFavor: 3 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Apology | null => {
  if (!isNpc(id) || !APOLOGIES[id]) return null
  return { ...APOLOGIES[id] }
}

/** 道歉回应（副本），未知给 null */
export function apologyOf(id: unknown): Apology | null {
  return find(id)
}

/** 是否原谅（好感够） */
export function canForgive(id: unknown, favor: number): boolean {
  const a = find(id)
  return !!a && Number.isFinite(favor) && favor >= a.needFavor && Number.isInteger(favor)
}

/** 是否已原谅（同 canForgive） */
export function isForgiven(id: unknown, favor: number): boolean {
  return canForgive(id, favor)
}

/** 全部 NPC id */
export function apologyIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function apologyLine(id: unknown): string {
  const a = find(id)
  return a ? `${id}：${a.text}` : ''
}
