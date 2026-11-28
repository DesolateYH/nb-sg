/**
 * NPC 弟子 —— 每人名下的弟子名录与收徒资格，纯数据。
 *
 * ⚠ 弟子名与门槛 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Disciple {
  name: string
  level: number
}

export const DISCIPLES: Record<string, Disciple[]> = {
  huolang: [
    { name: '邴小满', level: 4 },
    { name: '阿禾', level: 2 },
  ],
  tiejiang: [
    { name: '樊小炉', level: 6 },
    { name: '石头', level: 3 },
  ],
  xuanshangpai: [
    { name: '小满', level: 1 },
    { name: '阿竹', level: 2 },
  ],
}

const MIN_TEACH_LEVEL = 10
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (d: Disciple): Disciple => ({ ...d })

/** 弟子名录（副本），未知给空数组 */
export function disciplesOf(id: unknown): Disciple[] {
  if (!isNpc(id) || !DISCIPLES[id]) return []
  return DISCIPLES[id].map(copy)
}

/** 弟子数量 */
export function discipleCount(id: unknown): number {
  return disciplesOf(id).length
}

/** 弟子名列表 */
export function discipleNames(id: unknown): string[] {
  return disciplesOf(id).map((d) => d.name)
}

/** 是否够资格收徒 */
export function canTakeDisciple(id: unknown, level: number): boolean {
  return isNpc(id) && Number.isFinite(level) && level >= MIN_TEACH_LEVEL && Number.isInteger(level)
}

/** 一行可读，未知给空串 */
export function discipleLine(id: unknown): string {
  const names = discipleNames(id)
  return names.length ? `门下：${names.join('、')}` : ''
}
