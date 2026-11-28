/**
 * NPC 威胁回应 —— 被吓唬时对方怎么反应，纯数据。
 *
 * ⚠ 回应与抵抗值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Threat {
  text: string
  resist: number
}

export const THREATS: Record<string, Threat> = {
  huolang: { text: '陪笑道：有话好说。', resist: 3 },
  tiejiang: { text: '把锤子往炉沿一磕：你吓唬谁？', resist: 8 },
  xuanshangpai: { text: '往后退了半步：别、别动手。', resist: 1 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Threat | null => {
  if (!isNpc(id) || !THREATS[id]) return null
  return { ...THREATS[id] }
}

/** 威胁回应（副本），未知给 null */
export function threatOf(id: unknown): Threat | null {
  return find(id)
}

/** 是否被吓住（威胁值 > 抵抗值） */
export function isIntimidated(id: unknown, threat: number): boolean {
  const t = find(id)
  return !!t && Number.isFinite(threat) && threat > t.resist && Number.isInteger(threat)
}

/** 威胁条数（有则 1） */
export function threatCount(id: unknown): number {
  return find(id) ? 1 : 0
}

/** 全部 NPC id */
export function threatIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function threatLine(id: unknown): string {
  const t = find(id)
  return t ? `${id}：${t.text}` : ''
}
