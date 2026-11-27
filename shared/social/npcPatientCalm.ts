/**
 * NPC 沉得住气 —— 对此人当下的一种读数，纯数据。
 *
 * ⚠ 文案与程度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface PatientCalm {
  text: string
  level: number
}

export const PATIENTCALMS: Record<string, PatientCalm> = {
  huolang: { text: '慢慢跟人讲价。', level: 8 },
  tiejiang: { text: '料不好就再挑一块。', level: 7 },
  xuanshangpai: { text: '告示念错就重念。', level: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): PatientCalm | null => {
  if (!isNpc(id) || !PATIENTCALMS[id]) return null
  return { ...PATIENTCALMS[id] }
}

/** 沉得住气（副本），未知给 null */
export function patientCalmOf(id: unknown): PatientCalm | null { return find(id) }
/** 文字，未知给空串 */
export function patientCalmLine(id: unknown): string { const v = find(id); return v ? v.text : '' }
/** 程度，未知给 0 */
export function patientCalmLevel(id: unknown): number { const v = find(id); return v ? v.level : 0 }
/** 是否达标（>=6） */
export function isPatientCalm(id: unknown): boolean { return patientCalmLevel(id) >= 6 }
/** 全部 NPC id */
export function patientCalmIds(): string[] { return Object.keys(PATIENTCALMS) }
