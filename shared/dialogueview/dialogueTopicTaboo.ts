/**
 * NPC 话题禁忌 —— 哪些话不能在他面前提，纯数据。
 *
 * ⚠ 话题与缘由 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const TOPIC_TABOOS: Record<string, Record<string, string>> = {
  huolang: { debts: '赊账的事别提。', loss: '亏本那回别问。' },
  tiejiang: { oldroad: '旧道塌方的事别提。', badsteel: '说他铁软准翻脸。' },
  xuanshangpai: { ghost: '碑林夜里的传闻别讲。', coward: '别笑他胆小。' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, topic: unknown): string => {
  if (!isNpc(id) || typeof topic !== 'string') return ''
  const table = TOPIC_TABOOS[id]
  return table && Object.prototype.hasOwnProperty.call(table, topic) ? table[topic] : ''
}

/** 是否禁忌话题 */
export function isTopicTaboo(id: unknown, topic: unknown): boolean {
  return find(id, topic) !== ''
}

/** 禁忌缘由，未知给空串 */
export function tabooReason(id: unknown, topic: unknown): string {
  return find(id, topic)
}

/** 一行可读，未知给空串 */
export function tabooLine(id: unknown): string {
  if (!isNpc(id) || !TOPIC_TABOOS[id]) return ''
  return Object.values(TOPIC_TABOOS[id]).join(' ')
}

/** 禁忌数 */
export function tabooCount(id: unknown): number {
  if (!isNpc(id) || !TOPIC_TABOOS[id]) return 0
  return Object.keys(TOPIC_TABOOS[id]).length
}

/** 全部 NPC id */
export function topicTabooIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
