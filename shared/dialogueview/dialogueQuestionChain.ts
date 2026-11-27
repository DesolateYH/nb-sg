/**
 * NPC 追问链 —— 一层层问下去的问题，纯数据。
 *
 * ⚠ 问题文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface QuestionStep {
  text: string
}

export const CHAINS: Record<string, QuestionStep[]> = {
  huolang: [{ text: '这批货打哪儿来？' }, { text: '那路上遇过什么事？' }],
  tiejiang: [{ text: '这铁什么成色？' }, { text: '能打把好剑吗？' }],
  xuanshangpai: [{ text: '告示上写的真的？' }],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 第 n 步问题（副本），越界给 null */
export function chainStepOf(id: unknown, index: number): QuestionStep | null {
  if (!isNpc(id) || !CHAINS[id] || !Number.isSafeInteger(index) || index < 0) return null
  return index < CHAINS[id].length ? { ...CHAINS[id][index] } : null
}

/** 全部问题连成一段 */
export function chainText(id: unknown): string {
  if (!isNpc(id) || !CHAINS[id]) return ''
  return CHAINS[id].map((s) => s.text).join(' ')
}

/** 追问链长度 */
export function chainDepth(id: unknown): number {
  return isNpc(id) && CHAINS[id] ? CHAINS[id].length : 0
}

/** 是否深入追问（index>=1 且存在） */
export function isDeepQuestion(id: unknown, index: number): boolean {
  return chainStepOf(id, index) !== null && index >= 1
}

/** 全部 NPC id */
export function chainIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
