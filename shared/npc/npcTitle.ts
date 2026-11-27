/**
 * NPC 称号体系 —— 头衔从 NPCS 现取，配上身份档案的门派组成江湖称谓。
 *
 * 纯数据、不进协议存档，两端现算同值。
 */
import { NPCS } from '../npc'
import { NPC_PROFILES } from './npcIdentity'

/** 去重后的非空头衔名录 */
export const TITLE_REGISTRY: readonly string[] = [
  ...new Set(NPCS.map((n) => n.title).filter((t) => typeof t === 'string' && t.length > 0)),
]

const titleSet = new Set<string>(TITLE_REGISTRY)

/** NPC 的头衔，未知 id 给空串（空头衔的木牌也返回空串） */
export function titleOf(id: unknown): string {
  if (typeof id !== 'string') return ''
  const n = NPCS.find((row) => row.id === id)
  return n ? n.title : ''
}

/** 门派 + 头衔的江湖称谓，未知或空头衔给空串 */
export function fullTitle(id: unknown): string {
  if (typeof id !== 'string') return ''
  const title = titleOf(id)
  if (!title) return ''
  const p = NPC_PROFILES.find((row) => row.id === id)
  if (!p) return ''
  return `${p.sect}·${title}`
}

/** 按头衔反查 NPC id 数组，空头衔 / 未知给空数组 */
export function npcByTitle(title: unknown): string[] {
  if (typeof title !== 'string' || !titleSet.has(title)) return []
  return NPCS.filter((n) => n.title === title).map((n) => n.id)
}

/** 一行可读：「姓名，人称X」，未知给空串 */
export function titleLine(id: unknown): string {
  if (typeof id !== 'string') return ''
  const n = NPCS.find((row) => row.id === id)
  if (!n) return ''
  return n.title ? `${n.name}，人称「${n.title}」。` : `${n.name}，没有称号。`
}

/** 是否是一个「查不到头衔」的输入（未知 id / 原型链键 / 非字符串） */
export function titleOfUnknown(id: unknown): boolean {
  return titleOf(id) === ''
}
