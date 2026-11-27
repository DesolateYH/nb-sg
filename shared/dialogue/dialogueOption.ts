/**
 * NPC 对话选项 —— 对话界面里出现的动作选项，按等级与交谈次数解锁。
 *
 * 上下文（level / talks）外部传入；纯数据、不进协议存档。选项与门槛 demo 自创。
 */
import { NPCS } from '../npc'

export type OptionKind = 'trade' | 'chat' | 'gift' | 'leave'

export interface DialogueOption {
  id: string
  text: string
  kind: OptionKind
  minLevel: number
  minTalks: number
}

export interface OptionCtx {
  level: number
  talks: number
}

export const OPTIONS: Record<string, readonly DialogueOption[]> = {
  huolang: [
    { id: 'trade', text: '看看货', kind: 'trade', minLevel: 1, minTalks: 0 },
    { id: 'road', text: '打听路况', kind: 'chat', minLevel: 5, minTalks: 1 },
    { id: 'gift', text: '送件山货', kind: 'gift', minLevel: 1, minTalks: 3 },
    { id: 'leave', text: '告辞', kind: 'leave', minLevel: 1, minTalks: 0 },
  ],
  tiejiang: [
    { id: 'forge', text: '打造兵器', kind: 'trade', minLevel: 1, minTalks: 0 },
    { id: 'ore', text: '问问矿脉', kind: 'chat', minLevel: 5, minTalks: 2 },
    { id: 'gift', text: '送块好铁', kind: 'gift', minLevel: 1, minTalks: 3 },
    { id: 'leave', text: '告辞', kind: 'leave', minLevel: 1, minTalks: 0 },
  ],
  xuanshangpai: [
    { id: 'board', text: '看悬赏', kind: 'trade', minLevel: 1, minTalks: 0 },
    { id: 'gossip', text: '听他说闲话', kind: 'chat', minLevel: 3, minTalks: 1 },
    { id: 'gift', text: '送块残玉', kind: 'gift', minLevel: 1, minTalks: 3 },
    { id: 'leave', text: '告辞', kind: 'leave', minLevel: 1, minTalks: 0 },
  ],
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(OPTIONS, id)

const clean = (v: number, fallback: number): number =>
  Number.isFinite(v) && v >= fallback && Number.isInteger(v) ? v : fallback

const ctxOf = (c: OptionCtx): { level: number; talks: number } => {
  if (!c || typeof c !== 'object') return { level: 1, talks: 0 }
  return { level: clean(c.level, 1), talks: clean(c.talks, 0) }
}

/** 当前上下文可用的选项（副本） */
export function optionsFor(id: unknown, c: OptionCtx): DialogueOption[] {
  if (!isNpc(id)) return []
  const ctx = ctxOf(c)
  return OPTIONS[id]
    .filter((o) => o.minLevel <= ctx.level && o.minTalks <= ctx.talks)
    .map((o) => ({ ...o }))
}

/** 按 id 取选项定义（副本），未知给 null */
export function optionById(id: unknown, optionId: unknown): DialogueOption | null {
  if (!isNpc(id) || typeof optionId !== 'string') return null
  const o = OPTIONS[id].find((row) => row.id === optionId)
  return o ? { ...o } : null
}

/** 选项文本，未知给空串 */
export function optionText(id: unknown, optionId: unknown): string {
  const o = optionById(id, optionId)
  return o ? o.text : ''
}

/** 选项类别，未知给空串 */
export function optionKind(id: unknown, optionId: unknown): string {
  const o = optionById(id, optionId)
  return o ? o.kind : ''
}

/** 当前上下文是否能选某项 */
export function canPick(id: unknown, optionId: unknown, c: OptionCtx): boolean {
  return optionsFor(id, c).some((o) => o.id === optionId)
}

// NPCS 用于覆盖率自检
export function optionCoverage(): number {
  return NPCS.filter(isNpc).length
}
