/**
 * NPC 呼吸节奏 —— 安静时胸口起伏的快慢，纯数据。
 *
 * ⚠ 节奏与文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Breath {
  text: string
  rate: number
}

export const BREATHS: Record<string, Breath> = {
  huolang: { text: '说话间隙轻轻喘一口。', rate: 14 },
  tiejiang: { text: '打铁时呼吸粗重。', rate: 20 },
  xuanshangpai: { text: '念告示喘得慢。', rate: 10 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Breath | null => {
  if (!isNpc(id) || !BREATHS[id]) return null
  return { ...BREATHS[id] }
}

/** 呼吸（副本），未知给 null */
export function breathOf(id: unknown): Breath | null {
  return find(id)
}

/** 呼吸频率，未知给 0 */
export function breathRate(id: unknown): number {
  const b = find(id)
  return b ? b.rate : 0
}

/** 是否平静（<=12） */
export function isCalm(id: unknown): boolean {
  const v = breathRate(id)
  return v > 0 && v <= 12
}

/** 全部 NPC id */
export function breathIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function breathLine(id: unknown): string {
  const b = find(id)
  return b ? `${b.text}（${b.rate}/分）` : ''
}
