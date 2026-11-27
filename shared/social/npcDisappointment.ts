/**
 * NPC 失望 —— 期待落空时怎么反应，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Disappointment {
  text: string
  level: number
}

export const DISAPPOINTMENTS: Record<string, Disappointment> = {
  huolang: { text: '叹了口气，接着数钱。', level: 3 },
  tiejiang: { text: '把料往炉边一放，不再说话。', level: 7 },
  xuanshangpai: { text: '摇摇头，把告示翻了过去。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Disappointment | null => {
  if (!isNpc(id) || !DISAPPOINTMENTS[id]) return null
  return { ...DISAPPOINTMENTS[id] }
}

/** 失望反应（副本），未知给 null */
export function disappointmentOf(id: unknown): Disappointment | null {
  return find(id)
}

/** 反应文字，未知给空串 */
export function disappointmentLine(id: unknown): string {
  const d = find(id)
  return d ? d.text : ''
}

/** 失望程度，未知给 0 */
export function disappointmentLevel(id: unknown): number {
  const d = find(id)
  return d ? d.level : 0
}

/** 是否深为失望（>=6） */
export function isDeeplyLetDown(id: unknown): boolean {
  return disappointmentLevel(id) >= 6
}

/** 全部 NPC id */
export function disappointmentIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
