/**
 * NPC 称号传承 —— 名号是从谁那儿接过来的，纯数据。
 *
 * ⚠ 来源与称号 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Inheritance {
  from: string
  title: string
}

export const INHERITANCE: Record<string, Inheritance> = {
  huolang: { from: '父亲', title: '三代货郎' },
  tiejiang: { from: '师父', title: '铸剑传人' },
  xuanshangpai: { from: '守陵人', title: '守碑老人' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Inheritance | null => {
  if (!isNpc(id) || !INHERITANCE[id]) return null
  return { ...INHERITANCE[id] }
}

/** 称号传承（副本），未知给 null */
export function inheritanceOf(id: unknown): Inheritance | null {
  return find(id)
}

/** 是否继承自某称号 */
export function isInherited(id: unknown, title: unknown): boolean {
  const i = find(id)
  return !!i && typeof title === 'string' && i.title === title
}

/** 全部 NPC id */
export function inheritIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function inheritLine(id: unknown): string {
  const i = find(id)
  return i ? `${i.title}（承自${i.from}）` : ''
}
