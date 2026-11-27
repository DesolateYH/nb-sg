/**
 * 对话追问 —— NPC 回答完后反问玩家的话，按话题取，纯数据。
 *
 * ⚠ 词条 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Followup {
  topic: string
  text: string
}

export const FOLLOWUPS: Record<string, Followup[]> = {
  huolang: [
    { topic: '货', text: '你打算买点什么？' },
    { topic: '路', text: '你要往哪边去？' },
  ],
  tiejiang: [
    { topic: '铁', text: '你要打兵器还是护具？' },
    { topic: '矿', text: '你见过赤铁矿？' },
  ],
  xuanshangpai: [
    { topic: '告示', text: '你想接哪一张？' },
    { topic: '碑', text: '你去过碑林？' },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, topic: unknown): Followup | null => {
  if (!isNpc(id) || typeof topic !== 'string') return null
  const hit = FOLLOWUPS[id].find((f) => f.topic === topic)
  return hit ? { ...hit } : null
}

/** 某话题的追问文本，未命中给空串 */
export function followupFor(id: unknown, topic: unknown): string {
  const f = find(id, topic)
  return f ? f.text : ''
}

/** 是否有某话题的追问 */
export function hasFollowup(id: unknown, topic: unknown): boolean {
  return find(id, topic) !== null
}

/** 该 NPC 可追问的话题 */
export function followupTopics(id: unknown): string[] {
  if (!isNpc(id)) return []
  return FOLLOWUPS[id].map((f) => f.topic)
}

/** 追问条数 */
export function followupCount(id: unknown): number {
  return isNpc(id) ? FOLLOWUPS[id].length : 0
}

/** 一行可读，未知给空串 */
export function followupLine(id: unknown, topic: unknown): string {
  const text = followupFor(id, topic)
  return text ? `（追问）${text}` : ''
}
