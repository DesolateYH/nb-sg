/**
 * NPC 门派中立 —— 遇事时各派置身事外的程度，纯数据。
 *
 * ⚠ 中立度与文案 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface Neutrality {
  text: string
  score: number
}

export const NEUTRALITY: Record<string, Neutrality> = {
  '行商': { text: '谁给钱就替谁跑腿。', score: 8 },
  '铸剑一脉': { text: '只管打铁，旁事不问。', score: 6 },
  '守陵人之后': { text: '碑林的事才管。', score: 4 },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const find = (id: unknown): Neutrality | null => {
  if (!isSect(id) || !NEUTRALITY[id]) return null
  return { ...NEUTRALITY[id] }
}

/** 中立度（副本），未知给 null */
export function neutralityOf(id: unknown): Neutrality | null {
  return find(id)
}

/** 中立分值，未知给 0 */
export function neutralityScore(id: unknown): number {
  const n = find(id)
  return n ? n.score : 0
}

/** 是否超然（>=7） */
export function isNeutral(id: unknown): boolean {
  return neutralityScore(id) >= 7
}

/** 全部门派 id */
export function neutralityIds(): string[] {
  return SECTS.map((s) => s.id)
}

/** 一行可读，未知给空串 */
export function neutralityLine(id: unknown): string {
  const n = find(id)
  return n ? `${n.text}（中立 ${n.score}）` : ''
}
