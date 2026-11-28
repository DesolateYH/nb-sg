/**
 * 对话抉择 —— 带门槛与后果的选项，纯数据。
 *
 * 等级 / 声望外部传入；不进协议存档。选项与后果 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Choice {
  id: string
  text: string
  outcome: string
  minLevel: number
  minRep: number
}

export interface ChoiceCtx {
  level: number
  rep: number
}

export const CHOICES: Record<string, Choice[]> = {
  huolang: [
    { id: 'buy', text: '买下这批货', outcome: '付了五铢，货进了背包。', minLevel: 1, minRep: 0 },
    { id: 'ask', text: '打听谷外的事', outcome: '货郎压低嗓子讲了一段。', minLevel: 5, minRep: 10 },
  ],
  tiejiang: [
    { id: 'forge', text: '打造一件兵器', outcome: '炉火又旺了一些。', minLevel: 1, minRep: 0 },
    { id: 'learn', text: '请教铸剑的门道', outcome: '铁匠多说了两句。', minLevel: 8, minRep: 20 },
  ],
  xuanshangpai: [
    { id: 'read', text: '细看告示', outcome: '记下了一张告示。', minLevel: 1, minRep: 0 },
    { id: 'copy', text: '抄一份碑文', outcome: '碑上的字多认得几个。', minLevel: 6, minRep: 15 },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const clean = (v: number, fallback: number): number =>
  Number.isFinite(v) && v >= fallback && Number.isInteger(v) ? v : fallback

const ctxOf = (c: ChoiceCtx | null | undefined): { level: number; rep: number } => {
  if (!c || typeof c !== 'object') return { level: 1, rep: 0 }
  return { level: clean(c.level, 1), rep: clean(c.rep, 0) }
}

/** 当前可选的抉择（副本） */
export function choicesFor(id: unknown, c: ChoiceCtx): Choice[] {
  if (!isNpc(id)) return []
  const ctx = ctxOf(c)
  return CHOICES[id]
    .filter((ch) => ch.minLevel <= ctx.level && ch.minRep <= ctx.rep)
    .map((ch) => ({ ...ch }))
}

/** 按 id 取抉择（副本），未知给 null */
export function choiceById(id: unknown, choiceId: unknown): Choice | null {
  if (!isNpc(id) || typeof choiceId !== 'string') return null
  const ch = CHOICES[id].find((row) => row.id === choiceId)
  return ch ? { ...ch } : null
}

/** 抉择后果，门槛不够 / 未知给空串 */
export function choiceOutcome(id: unknown, choiceId: unknown, c: ChoiceCtx): string {
  const ch = choiceById(id, choiceId)
  if (!ch) return ''
  const ctx = ctxOf(c)
  return ctx.level >= ch.minLevel && ctx.rep >= ch.minRep ? ch.outcome : ''
}

/** 当前是否可选某项 */
export function canChoose(id: unknown, choiceId: unknown, c: ChoiceCtx): boolean {
  return choicesFor(id, c).some((ch) => ch.id === choiceId)
}

/** 抉择条数 */
export function choiceCount(id: unknown): number {
  return isNpc(id) ? CHOICES[id].length : 0
}
