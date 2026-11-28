/**
 * NPC 门派使者 —— 各派派出来走动的人，纯数据。
 *
 * ⚠ 使者与位阶 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface Envoy {
  name: string
  rank: number
}

export const ENVOYS: Record<string, Envoy> = {
  '行商': { name: '邴小满', rank: 2 },
  '铸剑一脉': { name: '樊小炉', rank: 3 },
  '守陵人之后': { name: '阿禾', rank: 1 },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const find = (id: unknown): Envoy | null => {
  if (!isSect(id) || !ENVOYS[id]) return null
  return { ...ENVOYS[id] }
}

/** 使者（副本），未知给 null */
export function envoyOf(id: unknown): Envoy | null {
  return find(id)
}

/** 位阶，未知给 0 */
export function envoyRank(id: unknown): number {
  const e = find(id)
  return e ? e.rank : 0
}

/** 是否资深使者（>=3） */
export function isSenior(id: unknown): boolean {
  return envoyRank(id) >= 3
}

/** 全部门派 id */
export function envoyIds(): string[] {
  return SECTS.map((s) => s.id)
}

/** 一行可读，未知给空串 */
export function envoyLine(id: unknown): string {
  const e = find(id)
  return e ? `${id}使者：${e.name}（位阶 ${e.rank}）` : ''
}
