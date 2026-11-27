/**
 * NPC 伙伴 —— 身边跟着的小动物，纯数据（null 表示没有）。
 *
 * ⚠ 伙伴与亲密度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Pet {
  name: string
  bond: number
}

export const PETS: Record<string, Pet | null> = {
  huolang: { name: '花猫', bond: 6 },
  tiejiang: { name: '黄狗', bond: 8 },
  xuanshangpai: null,
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Pet | null => {
  if (!isNpc(id) || !Object.prototype.hasOwnProperty.call(PETS, id)) return null
  const p = PETS[id]
  return p ? { ...p } : null
}

/** 伙伴（副本），无 / 未知给 null */
export function petOf(id: unknown): Pet | null {
  return find(id)
}

/** 亲密度，无则 0 */
export function petBond(id: unknown): number {
  const p = find(id)
  return p ? p.bond : 0
}

/** 是否有伙伴 */
export function hasPet(id: unknown): boolean {
  return find(id) !== null
}

/** 有伙伴的 NPC id */
export function petIds(): string[] {
  return NPC_PROFILES.map((p) => p.id).filter(hasPet)
}

/** 一行可读，未知 / 无给空串 */
export function petLine(id: unknown): string {
  const p = find(id)
  return p ? `${id}养着${p.name}（亲密 ${p.bond}）` : ''
}
