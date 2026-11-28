/**
 * 对话目光 —— 对不同交情的玩家，NPC 眼神落在哪儿，纯数据。
 *
 * ⚠ 目光文案与强度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Gaze {
  text: string
  intensity: number
  eye: boolean
}

export const GAZES: Record<string, Record<string, Gaze>> = {
  huolang: {
    stranger: { text: '扫一眼货就停住', intensity: 1, eye: false },
    known: { text: '抬眼打量', intensity: 2, eye: false },
    trusted: { text: '直视着你说话', intensity: 3, eye: true },
  },
  tiejiang: {
    stranger: { text: '盯着炉火不看你', intensity: 1, eye: false },
    known: { text: '抬眼看一下又低头', intensity: 2, eye: false },
    trusted: { text: '直视着你点头', intensity: 3, eye: true },
  },
  xuanshangpai: {
    stranger: { text: '从告示上移开一眼', intensity: 1, eye: false },
    known: { text: '眯着眼看你', intensity: 2, eye: false },
    trusted: { text: '直视着你招手', intensity: 3, eye: true },
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const find = (id: unknown, rel: unknown): Gaze | null => {
  if (!isNpc(id) || typeof rel !== 'string') return null
  const table = GAZES[id]
  if (!table || !Object.prototype.hasOwnProperty.call(table, rel)) return null
  return { ...table[rel] }
}

/** 目光文字，未知给空串 */
export function gazeOf(id: unknown, rel: unknown): string {
  const g = find(id, rel)
  return g ? g.text : ''
}

/** 目光强度，未知给 0 */
export function gazeIntensity(id: unknown, rel: unknown): number {
  const g = find(id, rel)
  return g ? g.intensity : 0
}

/** 是否直视 */
export function isEyeContact(id: unknown, rel: unknown): boolean {
  const g = find(id, rel)
  return g ? g.eye : false
}

/** 该 NPC 的目光关系列表 */
export function gazeRelations(id: unknown): string[] {
  if (!isNpc(id) || !GAZES[id]) return []
  return Object.keys(GAZES[id])
}

/** 一行可读，未知给空串 */
export function gazeLine(id: unknown, rel: unknown): string {
  const text = gazeOf(id, rel)
  return text ? `${id}：${text}` : ''
}
