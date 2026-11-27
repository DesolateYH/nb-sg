/**
 * NPC 居所 —— 每人住处的名字、描述与所在地域，纯数据。
 *
 * ⚠ 居所文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Home {
  id: string
  desc: string
  region: string
}

export const HOMES: Record<string, Home> = {
  huolang: { id: 'huolang-cun', desc: '摊后一间矮屋，堆满货箱。', region: '中心村' },
  tiejiang: { id: 'tiejiang-lu', desc: '炉边搭的偏厦，夜里也亮着火。', region: '中心村' },
  xuanshangpai: { id: 'stele-hut', desc: '碑林旁的小屋，墙上贴满抄纸。', region: '残碑林' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Home | null => {
  if (!isNpc(id) || !HOMES[id]) return null
  return { ...HOMES[id] }
}

/** 居所（副本），未知给 null */
export function homeOf(id: unknown): Home | null {
  return find(id)
}

/** 居所所在地域，未知给空串 */
export function homeRegion(id: unknown): string {
  const h = find(id)
  return h ? h.region : ''
}

/** 是否某人的居所 id */
export function isHomeOf(id: unknown, homeId: unknown): boolean {
  const h = find(id)
  return !!h && typeof homeId === 'string' && h.id === homeId
}

/** 全部居所 id */
export function homeIds(): string[] {
  return Object.values(HOMES).map((h) => h.id)
}

/** 一行可读，未知给空串 */
export function homeLine(id: unknown): string {
  const h = find(id)
  return h ? `${h.id}：${h.desc}` : ''
}
