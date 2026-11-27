/**
 * NPC 门派纪年 —— 各派创立那年与一句旧话，纯数据。
 *
 * ⚠ 年份与文案 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface Anniversary {
  text: string
  founded: number
}

export const ANNIVERSARIES: Record<string, Anniversary> = {
  '行商': { text: '挑着担子立下的字号。', founded: 900 },
  '铸剑一脉': { text: '第一炉铁水出的那年。', founded: 850 },
  '守陵人之后': { text: '接下守碑的差事那年。', founded: 780 },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const find = (id: unknown): Anniversary | null => {
  if (!isSect(id) || !ANNIVERSARIES[id]) return null
  return { ...ANNIVERSARIES[id] }
}
const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 纪年（副本），未知给 null */
export function anniversaryOf(id: unknown): Anniversary | null {
  return find(id)
}

/** 传承了多少年，坏年份给 0 */
export function yearsActive(id: unknown, now: number): number {
  const a = find(id)
  if (!a) return 0
  const n = clean(now)
  return n ? Math.max(0, n - a.founded) : 0
}

/** 是否百年老派 */
export function isOld(id: unknown, now: number): boolean {
  return yearsActive(id, now) >= 100
}

/** 全部门派 id */
export function anniversaryIds(): string[] {
  return SECTS.map((s) => s.id)
}

/** 一行可读，未知给空串 */
export function anniversaryLine(id: unknown): string {
  const a = find(id)
  return a ? `${a.text}（创立于 ${a.founded}）` : ''
}
