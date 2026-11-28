/**
 * 门派武学 —— 每派传承的职业与招牌招式，招式从 classes 表现算。
 *
 * ⚠ 门派与职业的对应、招牌名与传授门槛 demo 自创（官方无门派对应数据）。
 * 纯数据、不进协议存档。
 */
import { CLASS_IDS, skillsOf } from '../classes'
import type { ClassId } from '../types'
import { SECTS } from './npcSect'

export interface SectArt {
  classId: ClassId
  signature: string
  minLevel: number
}

export const SECT_ARTS: Record<string, SectArt> = {
  '行商': { classId: 'youxia', signature: '游走商路的一记轻身斩', minLevel: 5 },
  '铸剑一脉': { classId: 'jianshi', signature: '开炉锻剑的沉锋一击', minLevel: 8 },
  '守陵人之后': { classId: 'haojie', signature: '守碑人的横刀守势', minLevel: 10 },
}

const isSect = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(SECT_ARTS, v)
  && SECTS.some((s) => s.id === v)

const clean = (lv: number): number =>
  Number.isFinite(lv) && lv >= 1 && Number.isInteger(lv) ? lv : 1

/** 门派武学定义（副本），未知给 null */
export function artOf(id: unknown): SectArt | null {
  if (!isSect(id)) return null
  return { ...SECT_ARTS[id] }
}

/** 传承职业 id，未知给空串 */
export function artClassOf(id: unknown): string {
  const art = artOf(id)
  return art ? art.classId : ''
}

/** 该门派在等级下能传授的招式 */
export function movesForSect(id: unknown, level: number): { name: string; level: number }[] {
  const art = artOf(id)
  if (!art || !CLASS_IDS.includes(art.classId)) return []
  return skillsOf(art.classId, clean(level)).map((m) => ({ name: m.name, level: m.level }))
}

/** 是否够等级学该派武学 */
export function canTeach(id: unknown, level: number): boolean {
  const art = artOf(id)
  return !!art && clean(level) >= art.minLevel
}

/** 一行可读，未知给空串 */
export function artLine(id: unknown): string {
  const art = artOf(id)
  return art ? `${id}：${art.signature}（${art.minLevel} 级可学）` : ''
}
