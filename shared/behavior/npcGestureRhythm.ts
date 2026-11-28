/**
 * NPC 手势节奏 —— 说话时多久做个小动作，纯数据。
 *
 * ⚠ 节奏与间隔 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Rhythm {
  text: string
  interval: number
}

export const RHYTHMS: Record<string, Rhythm> = {
  huolang: { text: '说到价钱就伸手比划', interval: 15 },
  tiejiang: { text: '每句重音都敲一下锤', interval: 30 },
  xuanshangpai: { text: '念一句点一下头', interval: 18 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Rhythm | null => {
  if (!isNpc(id) || !RHYTHMS[id]) return null
  return { ...RHYTHMS[id] }
}

/** 节奏（副本），未知给 null */
export function rhythmOf(id: unknown): Rhythm | null {
  return find(id)
}

/** 间隔 tick，未知给 0 */
export function rhythmInterval(id: unknown): number {
  const r = find(id)
  return r ? r.interval : 0
}

/** 是否快节奏（<=20） */
export function isQuick(id: unknown): boolean {
  const n = rhythmInterval(id)
  return n > 0 && n <= 20
}

/** 全部 NPC id */
export function rhythmIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function rhythmLine(id: unknown): string {
  const r = find(id)
  return r ? `${r.text}（每 ${r.interval} tick）` : ''
}
