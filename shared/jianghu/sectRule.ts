/**
 * NPC 门派戒律 —— 各派的规矩条目，纯数据。
 *
 * ⚠ 戒律文案 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface Rule {
  id: string
  text: string
}

export const RULES: Record<string, Rule[]> = {
  '行商': [
    { id: 'h1', text: '不短斤少两。' },
    { id: 'h2', text: '不卖来路不明的货。' },
  ],
  '铸剑一脉': [
    { id: 't1', text: '不为恶人铸兵。' },
    { id: 't2', text: '炉火不熄，手艺不丢。' },
  ],
  '守陵人之后': [
    { id: 's1', text: '不掘人碑。' },
    { id: 's2', text: '守字不出口。' },
  ],
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const copy = (r: Rule): Rule => ({ ...r })

/** 戒律（深副本），未知给空 */
export function rulesOf(id: unknown): Rule[] {
  if (!isSect(id) || !RULES[id]) return []
  return RULES[id].map(copy)
}

/** 一行可读，未知给空串 */
export function ruleLine(id: unknown): string {
  return rulesOf(id).map((r) => r.text).join(' ')
}

/** 戒律数 */
export function ruleCount(id: unknown): number {
  return rulesOf(id).length
}

/** 是否某条戒律 */
export function isRule(id: unknown, ruleId: unknown): boolean {
  if (typeof ruleId !== 'string') return false
  return rulesOf(id).some((r) => r.id === ruleId)
}

/** 全部门派 id */
export function ruleIds(): string[] {
  return SECTS.map((s) => s.id)
}
