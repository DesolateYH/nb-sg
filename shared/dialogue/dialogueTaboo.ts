/**
 * NPC 忌讳话题 —— 问了会触怒对方的话题与回应，提供规避过滤。
 *
 * 纯数据、不进协议存档。忌讳与回应 demo 自创。
 */
import { NPCS } from '../npc'

export interface Taboo {
  id: string
  response: string
}

export const TABOOS: Record<string, readonly Taboo[]> = {
  huolang: [
    { id: 'debts', response: '别跟我提赊账，规矩就是规矩。' },
    { id: 'loss', response: '上回亏的那笔？你再说一遍试试。' },
  ],
  tiejiang: [
    { id: 'oldroad', response: '别提那条旧道，提了我就想起我哥。' },
    { id: 'badsteel', response: '说我打的铁软？你拿来试试。' },
  ],
  xuanshangpai: [
    { id: 'ghost', response: '碑林夜里的事，别在白天说。' },
    { id: 'coward', response: '我胆小？那是我惜命。' },
  ],
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(TABOOS, id)

const idsOf = (id: string): string[] => TABOOS[id].map((t) => t.id)

/** 某话题是否是该 NPC 的忌讳 */
export function isTaboo(id: unknown, topicId: unknown): boolean {
  if (!isNpc(id) || typeof topicId !== 'string') return false
  return idsOf(id).includes(topicId)
}

/** 触怒时的回应，未知给空串 */
export function tabooResponse(id: unknown, topicId: unknown): string {
  if (!isNpc(id) || typeof topicId !== 'string') return ''
  const t = TABOOS[id].find((row) => row.id === topicId)
  return t ? t.response : ''
}

/** 忌讳条数 */
export function tabooCount(id: unknown): number {
  return isNpc(id) ? TABOOS[id].length : 0
}

/** 从话题 id 列表里剔除忌讳，返回新数组；未知 NPC 原样返回副本 */
export function withoutTaboos(id: unknown, topics: readonly string[]): string[] {
  const list = Array.isArray(topics) ? topics.slice() : []
  if (!isNpc(id)) return list
  const set = new Set<string>(idsOf(id))
  return list.filter((t) => !set.has(t))
}

/** 规避提示 */
export function tabooHint(id: unknown): string {
  if (!isNpc(id)) return ''
  return `和${NPCS.find((n) => n.id === id)!.name}说话，避开：${idsOf(id).join('、')}。`
}
