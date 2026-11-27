/**
 * NPC 生肖 —— 按年龄推算的属相与五行，纯数据。
 *
 * ⚠ 推算口径 demo 自创（以年龄模十二）。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const ZODIACS: readonly string[] = [
  '鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪',
] as const

const ELEMENTS: readonly string[] = ['木', '火', '土', '金', '水'] as const
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown): { name: string; index: number } | null => {
  if (!isNpc(id)) return null
  const p = NPC_PROFILES.find((row) => row.id === id)!
  const age = Number.isInteger(p.age) && p.age >= 0 ? p.age : 0
  const index = age % ZODIACS.length
  return { name: ZODIACS[index], index }
}

/** 生肖（副本），未知给 null */
export function zodiacOf(id: unknown): { name: string; index: number } | null {
  return find(id)
}

/** 生肖名，未知给空串 */
export function zodiacLine(id: unknown): string {
  const z = find(id)
  return z ? `属${z.name}` : ''
}

/** 五行，未知给空串 */
export function zodiacElement(id: unknown): string {
  const z = find(id)
  return z ? ELEMENTS[z.index % ELEMENTS.length] : ''
}

/** 是否同生肖 */
export function isSameZodiac(a: unknown, b: unknown): boolean {
  const za = find(a)
  const zb = find(b)
  return !!za && !!zb && za.index === zb.index
}

/** 全部 NPC id */
export function zodiacIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
