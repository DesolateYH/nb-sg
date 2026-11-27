/**
 * NPC 心愿 —— 每人一个想达成的事与所需进度，纯数据。
 *
 * ⚠ 心愿与门槛 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Dream {
  text: string
  need: number
}

export const DREAMS: Record<string, Dream> = {
  huolang: { text: '把货路开到谷外去。', need: 10 },
  tiejiang: { text: '打一把能传下去的好剑。', need: 8 },
  xuanshangpai: { text: '把碑林的字都抄下来。', need: 12 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 心愿定义（副本），未知给 null */
export function dreamOf(id: unknown): Dream | null {
  if (!isNpc(id) || !DREAMS[id]) return null
  return { ...DREAMS[id] }
}

/** 心愿完成度 0..1，坏计数退到 0 */
export function dreamProgress(id: unknown, count: number): number {
  const d = dreamOf(id)
  if (!d) return 0
  if (!Number.isFinite(count) || count < 0 || !Number.isInteger(count)) return 0
  return Math.min(1, count / d.need)
}

/** 是否某人的心愿文字 */
export function isDream(id: unknown, text: unknown): boolean {
  const d = dreamOf(id)
  return !!d && typeof text === 'string' && d.text === text
}

/** 心愿条数（有则 1） */
export function dreamCount(id: unknown): number {
  return dreamOf(id) ? 1 : 0
}

/** 一行可读，未知给空串 */
export function dreamLine(id: unknown, count: number): string {
  const d = dreamOf(id)
  return d ? `${d.text}（${Math.round(dreamProgress(id, count) * 100)}%）` : ''
}
