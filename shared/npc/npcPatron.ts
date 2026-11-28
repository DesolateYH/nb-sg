/**
 * NPC 靠山 —— 谁在背后照拂谁，纯数据。
 *
 * ⚠ 靠山关系与势力值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

export const PATRONS: Record<string, string> = {
  huolang: 'xuanshangpai',
  tiejiang: 'huolang',
  xuanshangpai: 'tiejiang',
}

const POWER: Record<string, number> = {
  'xuanshangpai': 3,
  'huolang': 2,
  'tiejiang': 4,
}

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 某人的靠山 id，无 / 未知给空串 */
export function patronOf(id: unknown): string {
  if (!isNpc(id) || !Object.prototype.hasOwnProperty.call(PATRONS, id)) return ''
  const p = PATRONS[id]
  return isNpc(p) && p !== id ? p : ''
}

/** 靠山势力值，未知给 0 */
export function patronPower(id: unknown): number {
  const patron = patronOf(id)
  return patron && Object.prototype.hasOwnProperty.call(POWER, patron) ? POWER[patron] : 0
}

/** 是否有人罩着 */
export function isPatronized(id: unknown): boolean {
  return patronOf(id) !== ''
}

/** 全部靠山 id（去重） */
export function patronTargets(): string[] {
  return [...new Set(Object.values(PATRONS).filter(isNpc))]
}

/** 一行可读，未知给空串 */
export function patronLine(id: unknown): string {
  const patron = patronOf(id)
  return patron ? `${id}的靠山是${patron}（势力 ${patronPower(id)}）` : ''
}
