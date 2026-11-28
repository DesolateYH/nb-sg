/**
 * 门派切口暗语 —— 各派的问话与答话，纯数据。
 *
 * ⚠ 切口与答话 demo 自创。不进协议存档。
 */
import { SECTS } from '../npc/npcSect'

export interface CodeWord {
  challenge: string
  response: string
}

export const CODEWORDS: Record<string, CodeWord> = {
  '行商': { challenge: '天下货走哪条路？', response: '哪里有买主就走哪条。' },
  '铸剑一脉': { challenge: '炉里烧的是什么？', response: '赤铁。' },
  '守陵人之后': { challenge: '碑上刻的是什么？', response: '守。' },
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string =>
  typeof v === 'string' && SECT_IDS.has(v) && Object.prototype.hasOwnProperty.call(CODEWORDS, v)

const entry = (sect: unknown): CodeWord | null =>
  isSect(sect) ? { ...CODEWORDS[sect] } : null

/** 切口问话，未知给空串 */
export function challengeOf(sect: unknown): string {
  const e = entry(sect)
  return e ? e.challenge : ''
}

/** 答话，未知给空串 */
export function responseOf(sect: unknown): string {
  const e = entry(sect)
  return e ? e.response : ''
}

/** 是否对上切口 */
export function tryCode(sect: unknown, answer: unknown): boolean {
  if (typeof answer !== 'string') return false
  const e = entry(sect)
  return !!e && answer.trim() === e.response
}

/** 有切口的门派 id */
export function codeSects(): string[] {
  return SECTS.map((s) => s.id).filter(isSect)
}

/** 一行可读，未知给空串 */
export function codeLine(sect: unknown): string {
  const e = entry(sect)
  return e ? `问：${e.challenge} 答：${e.response}` : ''
}
