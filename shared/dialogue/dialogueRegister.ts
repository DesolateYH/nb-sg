/**
 * 对话敬语自称 —— 每人怎么称呼自己、怎么称呼玩家，纯数据。
 *
 * ⚠ 称谓 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Register {
  self: string
  address: string
  formal: boolean
}

export const REGISTERS: Record<string, Register> = {
  huolang: { self: '在下', address: '客官', formal: true },
  tiejiang: { self: '老夫', address: '小兄弟', formal: false },
  xuanshangpai: { self: '老朽', address: '少侠', formal: true },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 敬语配置（副本），未知给 null */
export function registerOf(id: unknown): Register | null {
  if (!isNpc(id) || !REGISTERS[id]) return null
  return { ...REGISTERS[id] }
}

/** 自称 */
export function selfAddress(id: unknown): string {
  const r = registerOf(id)
  return r ? r.self : ''
}

/** 对玩家的称呼 */
export function addressPlayer(id: unknown): string {
  const r = registerOf(id)
  return r ? r.address : ''
}

/** 是否正式口吻 */
export function isFormal(id: unknown): boolean {
  const r = registerOf(id)
  return r ? r.formal : false
}

/** 一行可读，未知给空串 */
export function registerLine(id: unknown): string {
  const r = registerOf(id)
  return r ? `${r.self}称自己，唤人「${r.address}」` : ''
}
