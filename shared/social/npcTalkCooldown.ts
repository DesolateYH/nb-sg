/**
 * 对话冷却 —— 刚聊完再找同一人说话的间隔，纯数据。
 *
 * ⚠ 冷却时长 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const COOLDOWNS: Record<string, number> = {
  huolang: 20,
  tiejiang: 40,
  xuanshangpai: 30,
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const safe = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

/** 冷却时长，未知给 0 */
export function cooldownOf(id: unknown): number {
  if (!isNpc(id) || !Object.prototype.hasOwnProperty.call(COOLDOWNS, id)) return 0
  return COOLDOWNS[id]
}

/** 剩余冷却 tick，坏时刻给 0 */
export function remaining(id: unknown, lastTick: number, now: number): number {
  const cd = cooldownOf(id)
  if (!cd) return 0
  const last = safe(lastTick)
  const nowT = safe(now)
  if (last < 0 || nowT < 0) return 0
  return Math.max(0, last + cd - nowT)
}

/** 是否还在冷却 */
export function isCooling(id: unknown, lastTick: number, now: number): boolean {
  return remaining(id, lastTick, now) > 0
}

/** 冷却中的 NPC id */
export function cooldownIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function cooldownLine(id: unknown, lastTick: number, now: number): string {
  if (!isNpc(id)) return ''
  const left = remaining(id, lastTick, now)
  return left ? `${id}：还需等 ${left} tick` : `${id}：可以搭话`
}
