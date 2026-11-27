/**
 * NPC 传闻总览 —— 每个 NPC 手里攒了多少消息，纯数据。
 *
 * ⚠ 文案与数量 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface RumorSummary {
  text: string
  count: number
}

export const SUMMARY: Record<string, RumorSummary> = {
  huolang: { text: '谷里谷外的消息他都听一耳朵。', count: 6 },
  tiejiang: { text: '只关心矿和旧道那点事。', count: 3 },
  xuanshangpai: { text: '告示上的消息比谁都全。', count: 9 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): RumorSummary | null => {
  if (!isNpc(id) || !SUMMARY[id]) return null
  return { ...SUMMARY[id] }
}

/** 总览（副本），未知给 null */
export function summaryOf(id: unknown): RumorSummary | null {
  return find(id)
}

/** 消息数量，未知给 0 */
export function summaryScore(id: unknown): number {
  const s = find(id)
  return s ? s.count : 0
}

/** 消息是否够多 */
export function isInformed(id: unknown, count: number = 0): boolean {
  const s = find(id)
  return !!s && Number.isFinite(count) && count >= 0 && Number.isInteger(count) && count >= s.count
}

/** 全部 NPC id */
export function summaryIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function summaryLine(id: unknown): string {
  const s = find(id)
  return s ? `${s.text}（${s.count} 条）` : ''
}
