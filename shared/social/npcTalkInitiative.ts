/**
 * 搭话主动权 —— 交情不同，NPC 是等你开口还是先招呼你，纯数据。
 *
 * ⚠ 台词与主动性分值 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Initiative {
  text: string
  score: number
}

export const INITIATIVE: Record<string, Record<string, Initiative>> = {
  huolang: {
    stranger: { text: '等你先开口', score: 1 },
    known: { text: '抬眼示意', score: 2 },
    trusted: { text: '主动招呼你', score: 4 },
  },
  tiejiang: {
    stranger: { text: '只顾打铁', score: 0 },
    known: { text: '抬一下头', score: 1 },
    trusted: { text: '先停下锤子招呼', score: 3 },
  },
  xuanshangpai: {
    stranger: { text: '念他的告示', score: 1 },
    known: { text: '朝你点头', score: 2 },
    trusted: { text: '远远就喊你', score: 4 },
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, fam: unknown): Initiative | null => {
  if (!isNpc(id) || typeof fam !== 'string') return null
  const table = INITIATIVE[id]
  return table && Object.prototype.hasOwnProperty.call(table, fam) ? { ...table[fam] } : null
}

/** 主动性台词，未知给空串 */
export function initiativeOf(id: unknown, fam: unknown): string {
  const i = find(id, fam)
  return i ? i.text : ''
}

/** 主动性分值，未知给 0 */
export function initiativeScore(id: unknown, fam: unknown): number {
  const i = find(id, fam)
  return i ? i.score : 0
}

/** 是否主动搭话（分值 >=3） */
export function isForward(id: unknown, fam: unknown): boolean {
  return initiativeScore(id, fam) >= 3
}

/** 该 NPC 的交情档 */
export function initiativeFam(id: unknown): string[] {
  if (!isNpc(id) || !INITIATIVE[id]) return []
  return Object.keys(INITIATIVE[id])
}

/** 一行可读，未知给空串 */
export function initiativeLine(id: unknown, fam: unknown): string {
  const text = initiativeOf(id, fam)
  return text ? `${id}：${text}` : ''
}
