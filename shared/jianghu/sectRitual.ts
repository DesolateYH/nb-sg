/**
 * NPC 门派仪式 —— 各派例行的典礼，纯数据。
 *
 * ⚠ 仪式与频率 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface Ritual {
  text: string
  freq: number
}

export const RITUALS: Record<string, Ritual> = {
  '行商': { text: '开市前祭秤。', freq: 7 },
  '铸剑一脉': { text: '开炉先祭火。', freq: 120 },
  '守陵人之后': { text: '每年清明扫碑。', freq: 365 },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const find = (id: unknown): Ritual | null => {
  if (!isSect(id) || !RITUALS[id]) return null
  return { ...RITUALS[id] }
}

/** 仪式（副本），未知给 null */
export function ritualOf(id: unknown): Ritual | null {
  return find(id)
}

/** 间隔天数，未知给 0 */
export function ritualFreq(id: unknown): number {
  const r = find(id)
  return r ? r.freq : 0
}

/** 是否年度大典（>=100 天） */
export function isAnnual(id: unknown): boolean {
  return ritualFreq(id) >= 100
}

/** 全部门派 id */
export function ritualIds(): string[] {
  return SECTS.map((s) => s.id)
}

/** 一行可读，未知给空串 */
export function ritualLine(id: unknown): string {
  const r = find(id)
  return r ? `${r.text}（每 ${r.freq} 天）` : ''
}
