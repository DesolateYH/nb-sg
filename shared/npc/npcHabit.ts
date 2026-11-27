/**
 * NPC 习惯 —— 由 id 稳定哈希从习惯名录里取一条小动作。
 *
 * ⚠ 习惯词条 demo 自创。纯数据、两端现算、不进协议存档。
 */
import { NPCS } from '../npc'

export const HABITS: readonly string[] = [
  '说话前先搓一下手掌。',
  '数钱时嘴唇跟着动。',
  '听见锤声会下意识摸耳朵。',
  '走两步就回头看一眼木牌。',
] as const

const KNOWN = new Set<string>(NPCS.map((n) => n.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** id 的稳定 32 位哈希（Math.imul） */
export function habitSeed(id: unknown): number {
  if (!isNpc(id)) return 0
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** NPC 的小习惯，未知给空串 */
export function habitOf(id: unknown): string {
  if (!isNpc(id)) return ''
  return HABITS[habitSeed(id) % HABITS.length]
}

/** 是否是某 NPC 的真实习惯 */
export function isHabit(id: unknown, habit: unknown): boolean {
  return isNpc(id) && typeof habit === 'string' && HABITS.includes(habit)
}

/** 习惯名录长度 */
export function habitCount(id: unknown): number {
  return isNpc(id) ? HABITS.length : 0
}

/** 一行可读，未知给空串 */
export function habitLine(id: unknown): string {
  const habit = habitOf(id)
  return habit ? `习惯：${habit}` : ''
}
