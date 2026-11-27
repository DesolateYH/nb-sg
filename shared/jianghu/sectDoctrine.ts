/**
 * 门派教义 —— 各派奉行的道理与暗号式简称，纯数据。
 *
 * ⚠ 教义文案 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface Doctrine {
  text: string
  code: string
}

export const DOCTRINES: Record<string, Doctrine> = {
  '行商': { text: '货通天下，信字当先。', code: '信' },
  '铸剑一脉': { text: '器要趁手，人要守心。', code: '器' },
  '守陵人之后': { text: '守得住的，才配留下。', code: '守' },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const find = (id: unknown): Doctrine | null => {
  if (!isSect(id) || !DOCTRINES[id]) return null
  return { ...DOCTRINES[id] }
}

/** 教义（副本），未知给 null */
export function doctrineOf(id: unknown): Doctrine | null {
  return find(id)
}

/** 教义简称，未知给空串 */
export function doctrineCode(id: unknown): string {
  const d = find(id)
  return d ? d.code : ''
}

/** 是否某派的教义简称 */
export function isDoctrine(id: unknown, code: unknown): boolean {
  if (typeof code !== 'string') return false
  return doctrineCode(id) === code
}

/** 全部门派 id */
export function doctrineIds(): string[] {
  return SECTS.map((s) => s.id)
}

/** 一行可读，未知给空串 */
export function doctrineLine(id: unknown): string {
  const d = find(id)
  return d ? `${d.text}（${d.code}）` : ''
}
