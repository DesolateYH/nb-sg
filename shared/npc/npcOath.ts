/**
 * 结义誓词 —— 每对结义候选各一句誓词，两序同值，纯数据。
 *
 * ⚠ 誓词 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'
import { SWORN_PAIRS } from '../jianghu/swornBrother'

const key = (a: string, b: string): string => [a, b].sort().join('|')

export const OATHS: Record<string, string> = {
  [key(SWORN_PAIRS[0][0], SWORN_PAIRS[0][1])]: '有福同享，有难同当。',
  [key(SWORN_PAIRS[1][0], SWORN_PAIRS[1][1])]: '路见不平，拔刀相助。',
  [key(SWORN_PAIRS[2][0], SWORN_PAIRS[2][1])]: '一诺既出，驷马难追。',
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 某对NPC的誓词，两序同值，未知给空串 */
export function oathOf(a: unknown, b: unknown): string {
  if (!isNpc(a) || !isNpc(b) || a === b) return ''
  const k = key(a, b)
  return Object.prototype.hasOwnProperty.call(OATHS, k) ? OATHS[k] : ''
}

/** 是否真实誓词 */
export function isOath(a: unknown, oath: unknown): boolean {
  if (!isNpc(a) || typeof oath !== 'string') return false
  return SWORN_PAIRS.some((p) => p.includes(a as string) && oathOf(p[0], p[1]) === oath)
}

/** 涉及某 NPC 的誓词对数 */
export function oathCount(id: unknown): number {
  if (!isNpc(id)) return 0
  return SWORN_PAIRS.filter((p) => p.includes(id as string) && oathOf(p[0], p[1])).length
}

/** 有誓词的结对（副本） */
export function oathPairs(): [string, string][] {
  return SWORN_PAIRS.filter((p) => oathOf(p[0], p[1])).map((p) => [p[0], p[1]])
}

/** 一行可读，未知给空串 */
export function oathLine(a: unknown, b: unknown): string {
  const oath = oathOf(a, b)
  return oath ? `结义誓：${oath}` : ''
}
