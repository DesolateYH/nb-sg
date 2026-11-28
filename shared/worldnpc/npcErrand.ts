/**
 * NPC 跑腿委托 —— 托你把东西送到哪座驿站，站点从 WAYSTATIONS 守门。
 *
 * ⚠ 目的地与报酬 demo 自创。不进协议存档。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'

const VALID = new Set<string>(WAYSTATIONS.map((w) => w.id))

export interface Errand {
  to: string
  pay: number
}

export const ERRANDS: Record<string, Errand> = {
  huolang: { to: 'xigu1', pay: 60 },
  tiejiang: { to: 'guji1', pay: 40 },
  xuanshangpai: { to: 'cun', pay: 20 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Errand | null => {
  if (!isNpc(id) || !ERRANDS[id] || !VALID.has(ERRANDS[id].to)) return null
  return { ...ERRANDS[id] }
}

/** 跑腿委托（副本），未知给 null */
export function errandOf(id: unknown): Errand | null {
  return find(id)
}

/** 一行可读，未知给空串 */
export function errandLine(id: unknown): string {
  const e = find(id)
  return e ? `送到${e.to}，酬 ${e.pay} 五铢` : ''
}

/** 报酬，未知给 0 */
export function errandPay(id: unknown): number {
  const e = find(id)
  return e ? e.pay : 0
}

/** 是否长途（>=50） */
export function isLongErrand(id: unknown): boolean {
  return errandPay(id) >= 50
}

/** 全部 NPC id */
export function errandIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
