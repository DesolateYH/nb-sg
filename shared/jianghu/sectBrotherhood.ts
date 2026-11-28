/**
 * NPC 门派兄弟 —— 同门之间情分的厚薄，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface Brotherhood {
  text: string
  level: number
}

export const BROTHERHOOD: Record<string, Brotherhood> = {
  '行商': { text: '一路同行，照应归照应。', level: 4 },
  '铸剑一脉': { text: '师兄弟如亲兄弟。', level: 8 },
  '守陵人之后': { text: '各守各的碑，碰面才招呼。', level: 3 },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const find = (id: unknown): Brotherhood | null => {
  if (!isSect(id) || !BROTHERHOOD[id]) return null
  return { ...BROTHERHOOD[id] }
}

/** 兄弟情谊（副本），未知给 null */
export function brotherhoodOf(id: unknown): Brotherhood | null {
  return find(id)
}

/** 情分程度，未知给 0 */
export function brotherhoodLevel(id: unknown): number {
  const b = find(id)
  return b ? b.level : 0
}

/** 是否情同手足（>=6） */
export function isClose(id: unknown): boolean {
  return brotherhoodLevel(id) >= 6
}

/** 全部门派 id */
export function brotherhoodIds(): string[] {
  return SECTS.map((s) => s.id)
}

/** 一行可读，未知给空串 */
export function brotherhoodLine(id: unknown): string {
  const b = find(id)
  return b ? `${b.text}（${b.level}）` : ''
}
