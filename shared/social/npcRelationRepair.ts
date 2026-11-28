/**
 * NPC 关系修复 —— 闹翻之后要多少人情才能修好，纯数据。
 *
 * ⚠ 代价与文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Repair {
  cost: number
  text: string
}

export const REPAIR: Record<string, Repair> = {
  huolang: { cost: 8, text: '请他喝顿酒，账就翻篇。' },
  tiejiang: { cost: 15, text: '带块好铁去，炉火会旺些。' },
  xuanshangpai: { cost: 5, text: '替他重贴一遍告示就好。' },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Repair | null => {
  if (!isNpc(id) || !REPAIR[id]) return null
  return { ...REPAIR[id] }
}

/** 修复条件（副本），未知给 null */
export function repairOf(id: unknown): Repair | null {
  return find(id)
}

/** 修复所需人情，未知给 0 */
export function repairCost(id: unknown): number {
  const r = find(id)
  return r ? r.cost : 0
}

/** 是否够人情修复 */
export function canRepair(id: unknown, favor: number): boolean {
  const r = find(id)
  return !!r && Number.isFinite(favor) && favor >= r.cost && Number.isInteger(favor)
}

/** 全部 NPC id */
export function repairIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function repairLine(id: unknown): string {
  const r = find(id)
  return r ? `${r.text}（需 ${r.cost} 人情）` : ''
}
