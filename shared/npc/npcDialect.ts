/**
 * NPC 方言词 —— 按籍贯给每人几句方言与白话释义。
 *
 * 籍贯从身份档案现取，方言词条 demo 自创；纯数据、不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface DialectWord {
  word: string
  gloss: string
}

/** 籍贯 → 方言词条。全部 demo 自创 */
export const DIALECTS: Record<string, readonly DialectWord[]> = {
  '巴郡': [
    { word: '啥子', gloss: '什么' },
    { word: '莫得', gloss: '没有' },
    { word: '巴适', gloss: '舒服、好' },
  ],
  '乱石岗': [
    { word: '啥子', gloss: '什么' },
    { word: '整啥', gloss: '做什么' },
    { word: '雄起', gloss: '加油、振作' },
  ],
  '残碑林': [
    { word: '啥子', gloss: '什么' },
    { word: '晓得', gloss: '知道' },
    { word: '将就', gloss: '凑合' },
  ],
}

const findNpc = (id: unknown) =>
  typeof id === 'string' ? NPC_PROFILES.find((p) => p.id === id) ?? null : null

const allWords = new Set<string>(
  Object.values(DIALECTS).flat().map((w) => w.word),
)

/** NPC 的方言词条数组（副本），未知 id 给 null */
export function dialectOf(id: unknown): DialectWord[] | null {
  const p = findNpc(id)
  if (!p || !Object.prototype.hasOwnProperty.call(DIALECTS, p.origin)) return null
  return DIALECTS[p.origin].map((w) => ({ ...w }))
}

/** 第一句方言词，未知给空串 */
export function dialectWord(id: unknown): string {
  const d = dialectOf(id)
  return d && d.length ? d[0].word : ''
}

/** 「方言：X」，未知给空串 */
export function dialectLine(id: unknown): string {
  const d = dialectOf(id)
  if (!d || !d.length) return ''
  return `方言：${d.map((w) => w.word).join('、')}`
}

/** 是否是一条真实存在的方言词 */
export function isDialectWord(word: unknown): boolean {
  return typeof word === 'string' && allWords.has(word)
}

/** 方言词的白话释义，未知给空串 */
export function dialectGloss(word: unknown): string {
  if (typeof word !== 'string') return ''
  for (const list of Object.values(DIALECTS)) {
    const found = list.find((w) => w.word === word)
    if (found) return found.gloss
  }
  return ''
}
