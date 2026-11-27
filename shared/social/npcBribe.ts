/**
 * NPC 贿赂 —— 塞钱能不能把人收买，纯数据。
 *
 * ⚠ 门槛与回应 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Bribe {
  min: number
  text: string
}

export const BRIBES: Record<string, Bribe> = {
  huolang: { min: 30, text: '他把钱拢进袖子：这事好说。' },
  tiejiang: { min: 100, text: '他把钱推回来：老夫不收这个。' },
  xuanshangpai: { min: 20, text: '他看了看四周：你小声点。' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Bribe | null => {
  if (!isNpc(id) || !BRIBES[id]) return null
  return { ...BRIBES[id] }
}

/** 贿赂门槛（副本），未知给 null */
export function bribeOf(id: unknown): Bribe | null {
  return find(id)
}

/** 是否收下 */
export function bribeAccept(id: unknown, wuzhu: number): boolean {
  const b = find(id)
  return !!b && Number.isFinite(wuzhu) && wuzhu >= b.min && Number.isInteger(wuzhu)
}

/** 是否可收买 */
export function isBribable(id: unknown): boolean {
  return find(id) !== null
}

/** 全部 NPC id */
export function bribeIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function bribeLine(id: unknown): string {
  const b = find(id)
  return b ? `${id}（${b.min} 五铢）：${b.text}` : ''
}
