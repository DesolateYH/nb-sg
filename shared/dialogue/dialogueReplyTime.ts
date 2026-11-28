/**
 * NPC 回应节奏 —— 每人开口前的停顿秒数，忙时更慢，纯数据。
 *
 * ⚠ 秒数、忙时加成与分档 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

/** 基础停顿秒数 */
export const REPLY_TIMES: Record<string, number> = {
  huolang: 0.4,
  tiejiang: 1.2,
  xuanshangpai: 0.8,
}

const BUSY_STEP = 0.5
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const cleanBusy = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 回应停顿秒数，未知给 0 */
export function replyDelay(id: unknown, busy: number): number {
  if (!isNpc(id) || !REPLY_TIMES[id]) return 0
  return REPLY_TIMES[id] + cleanBusy(busy) * BUSY_STEP
}

/** 按停顿秒数分档；非数值给空串 */
export function replyBand(seconds: unknown): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0 || seconds > 1) return ''
  return seconds < 0.6 ? 'quick' : seconds < 1.0 ? 'normal' : 'slow'
}

/** 当前是否算慢回应（>=1 秒） */
export function isSlow(id: unknown, busy: number): boolean {
  return replyDelay(id, busy) >= 1
}

/** 回应时的神态说明，未知给空串 */
export function replyText(id: unknown, busy: number): string {
  if (!isNpc(id)) return ''
  const d = replyDelay(id, busy)
  return d >= 1 ? '慢吞吞地答话。' : d >= 0.6 ? '不紧不慢地应了一声。' : '张口就答。'
}

/** 一行可读，未知给空串 */
export function replyLine(id: unknown, busy: number): string {
  const text = replyText(id, busy)
  return text ? `顿了顿，${text}` : ''
}
