/**
 * NPC 回应延迟 —— 开口前要等多久，纯数据。
 *
 * ⚠ 文案与时长 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface ResponseDelay {
  text: string
  ticks: number
}

export const DELAYS: Record<string, ResponseDelay> = {
  huolang: { text: '张口就答', ticks: 5 },
  tiejiang: { text: '敲完这一锤才应', ticks: 40 },
  xuanshangpai: { text: '翻完告示才回头', ticks: 25 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): ResponseDelay | null => {
  if (!isNpc(id) || !DELAYS[id]) return null
  return { ...DELAYS[id] }
}

/** 回应延迟（副本），未知给 null */
export function delayOf(id: unknown): ResponseDelay | null {
  return find(id)
}

/** 延迟文字，未知给空串 */
export function delayLine(id: unknown): string {
  const d = find(id)
  return d ? d.text : ''
}

/** 延迟 tick，未知给 0 */
export function delayTicks(id: unknown): number {
  const d = find(id)
  return d ? d.ticks : 0
}

/** 是否慢回应（>=30） */
export function isSlowReply(id: unknown): boolean {
  return delayTicks(id) >= 30
}

/** 全部 NPC id */
export function delayIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
