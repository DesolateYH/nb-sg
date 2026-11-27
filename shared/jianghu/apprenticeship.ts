/**
 * 拜师 —— 门派收徒门槛与拜师后的属性加成，从门派名录派生。
 *
 * 等级与声望外部传入；纯数据、不进协议存档。门槛与加成 demo 自创。
 */
import { SECTS } from '../npc/npcSect'

export interface MasterReq {
  level: number
  rep: number
  master: string
  bonus: number
}

export const MASTER_REQ: Record<string, MasterReq> = {
  '行商': { level: 3, rep: 10, master: '邴老四', bonus: 2 },
  '铸剑一脉': { level: 5, rep: 20, master: '樊铁', bonus: 3 },
  '守陵人之后': { level: 8, rep: 30, master: '守碑老人', bonus: 1 },
}

const isSect = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(MASTER_REQ, v)
  && SECTS.some((s) => s.id === v)

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

/** 是否可拜入某派 */
export function canApprentice(sectId: unknown, level: number, rep: number): boolean {
  if (!isSect(sectId)) return false
  const req = MASTER_REQ[sectId]
  return clean(level) >= req.level && clean(rep) >= req.rep
}

/** 该派师父名，未知给空串 */
export function masterOf(sectId: unknown): string {
  return isSect(sectId) ? MASTER_REQ[sectId].master : ''
}

/** 拜师后的属性加成，未知给 0 */
export function apprenticeBonus(sectId: unknown): number {
  return isSect(sectId) ? MASTER_REQ[sectId].bonus : 0
}

/** 一行可读，未知给空串 */
export function apprenticeLine(sectId: unknown, level: number, rep: number): string {
  if (!isSect(sectId)) return ''
  const req = MASTER_REQ[sectId]
  return `拜${req.master}为师（需 ${req.level} 级、声望 ${req.rep}，加成 +${req.bonus}）`
}
