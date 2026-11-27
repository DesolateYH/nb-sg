/**
 * NPC 家人 —— 每人的亲属名录，纯数据，名字与称谓 demo 自创。
 *
 * 不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Kin {
  name: string
  relation: string
}

export const FAMILY: Record<string, Kin[]> = {
  huolang: [
    { name: '邴老伯', relation: '父' },
    { name: '邴小满', relation: '侄' },
  ],
  tiejiang: [
    { name: '樊大', relation: '兄' },
    { name: '樊小炉', relation: '徒' },
  ],
  xuanshangpai: [
    { name: '守碑老人', relation: '师' },
    { name: '阿禾', relation: '孙' },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (k: Kin): Kin => ({ ...k })

/** 家人名录（副本），未知给空数组 */
export function familyOf(id: unknown): Kin[] {
  if (!isNpc(id) || !FAMILY[id]) return []
  return FAMILY[id].map(copy)
}

/** 家人数量 */
export function memberCount(id: unknown): number {
  return familyOf(id).length
}

/** 是否有某亲属称谓 */
export function hasKin(id: unknown, relation: unknown): boolean {
  if (typeof relation !== 'string') return false
  return familyOf(id).some((k) => k.relation === relation)
}

/** 亲属名列表 */
export function kinNames(id: unknown): string[] {
  return familyOf(id).map((k) => k.name)
}

/** 一行可读，未知给空串 */
export function familyLine(id: unknown): string {
  const list = familyOf(id)
  return list.length ? list.map((k) => `${k.relation}·${k.name}`).join('、') : ''
}
