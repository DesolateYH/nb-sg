/**
 * NPC 打断回应 —— 话说到一半被人截了怎么答，纯数据。
 *
 * ⚠ 文案与火气 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Reply {
  text: string
  heat: number
}

export const REPLIES: Record<string, Reply> = {
  huolang: { text: '哎，先听我说完。', heat: 2 },
  tiejiang: { text: '锤子都停了，你倒插嘴。', heat: 7 },
  xuanshangpai: { text: '好好好，你先讲。', heat: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Reply | null => {
  if (!isNpc(id) || !REPLIES[id]) return null
  return { ...REPLIES[id] }
}

/** 打断回应（副本），未知给 null */
export function replyOf(id: unknown): Reply | null {
  return find(id)
}

/** 回应文字，未知给空串 */
export function replyLine(id: unknown): string {
  const r = find(id)
  return r ? r.text : ''
}

/** 火气，未知给 0 */
export function replyHeat(id: unknown): number {
  const r = find(id)
  return r ? r.heat : 0
}

/** 是否动火（>=6） */
export function isAngry(id: unknown): boolean {
  return replyHeat(id) >= 6
}

/** 全部 NPC id */
export function replyIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
