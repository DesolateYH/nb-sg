/**
 * 暗号链 —— 每名 NPC 的两步暗号，答对上一步才问下一步。
 *
 * 玩家答案与已答对标记外部传入；纯数据、不进协议存档。问题与答案 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface CodeStep {
  question: string
  answer: string
}

export const CODE_CHAIN: Record<string, readonly CodeStep[]> = {
  huolang: [
    { question: '货郎最怕什么天气？', answer: '雨' },
    { question: '雨里哪样货最抢手？', answer: '回城符' },
  ],
  tiejiang: [
    { question: '炉里烧的是什么？', answer: '炭' },
    { question: '什么石头能打好铁？', answer: '赤铁矿' },
  ],
  xuanshangpai: [
    { question: '木牌上写的是什么？', answer: '告示' },
    { question: '碑上刻得最深的是哪个字？', answer: '守' },
  ],
}

const isNpc = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(CODE_CHAIN, v)

const stepAt = (id: unknown, index: number): CodeStep | null => {
  if (!isNpc(id) || !Number.isSafeInteger(index) || index < 0) return null
  const chain = CODE_CHAIN[id]
  return index < chain.length ? { ...chain[index] } : null
}

/** 某步暗号（副本），越界 / 未知给 null */
export function codeStep(id: unknown, index: number): CodeStep | null {
  return stepAt(id, index)
}

/** 玩家答案是否正确（忽略首尾空白） */
export function answerStep(id: unknown, index: number, answer: unknown): boolean {
  const step = stepAt(id, index)
  if (!step || typeof answer !== 'string') return false
  return answer.trim() === step.answer
}

/** 已答对步数，封顶在链长 */
export function codeProgress(id: unknown, answers: readonly boolean[]): number {
  if (!isNpc(id) || !Array.isArray(answers)) return 0
  let n = 0
  for (const a of answers) if (a === true && n < CODE_CHAIN[id].length) n++
  return n
}

/** 是否全部答对 */
export function isCodeSolved(id: unknown, answers: readonly boolean[]): boolean {
  if (!isNpc(id)) return false
  return codeProgress(id, answers) === CODE_CHAIN[id].length
}

/** 一行可读，未知给空串 */
export function codeLine(id: unknown, index: number): string {
  const step = stepAt(id, index)
  return step ? step.question : ''
}
