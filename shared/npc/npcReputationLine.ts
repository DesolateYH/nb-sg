/**
 * NPC 声望评语 —— 玩家声望不同，NPC 评价的话也不同，纯数据。
 *
 * ⚠ 评语与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export type RemarkTier = 'low' | 'mid' | 'high'

export const REMARKS: Record<string, Record<RemarkTier, string>> = {
  huolang: {
    low: '生面孔，东西看好了再拿。',
    mid: '常来常往，价钱好说。',
    high: '你这名声，走到哪儿都不吃亏。',
  },
  tiejiang: {
    low: '新来的？材料齐再来。',
    mid: '你认得货，活儿做得快。',
    high: '冲你这名头，我给你打最好的。',
  },
  xuanshangpai: {
    low: '外乡人，先看清楚告示。',
    mid: '这几张活儿，你该能接。',
    high: '你这样的人物，告示上都配不上。',
  },
}

const TIERS: readonly RemarkTier[] = ['low', 'mid', 'high']
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const clean = (rep: number): number =>
  Number.isFinite(rep) && rep >= 0 && Number.isInteger(rep) ? rep : 0

const tierFor = (rep: number): RemarkTier => {
  const r = clean(rep)
  return r >= 80 ? 'high' : r >= 30 ? 'mid' : 'low'
}

/** 声望档列表 */
export function remarkTiers(): RemarkTier[] {
  return TIERS.slice()
}

/** 评语文字，未知给空串 */
export function remarkOf(id: unknown, rep: number): string {
  if (!isNpc(id)) return ''
  const table = REMARKS[id]
  return table ? table[tierFor(rep)] : ''
}

/** 评语口吻 */
export function remarkTone(id: unknown, rep: number): string {
  if (!isNpc(id)) return ''
  const tier = tierFor(rep)
  return tier === 'high' ? 'praise' : tier === 'mid' ? 'neutral' : 'warn'
}

/** 是否夸赞 */
export function isPraising(id: unknown, rep: number): boolean {
  return remarkTone(id, rep) === 'praise'
}

/** 一行可读，未知给空串 */
export function remarkLine(id: unknown, rep: number): string {
  const text = remarkOf(id, rep)
  return text ? `${id}：${text}` : ''
}
