/**
 * NPC 师承链 —— 谁师从谁，向上追溯历代师父，纯数据。
 *
 * ⚠ 师承关系 demo 自创。不进协议存档，两端现算同值。
 */
import { NPC_PROFILES } from './npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

/** NPC → 师父 id（空串表示无师） */
export const MENTORS: Record<string, string> = {
  huolang: '',
  tiejiang: '',
  xuanshangpai: 'huolang',
}

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 师父 id，无师 / 未知给空串 */
export function masterOf(id: unknown): string {
  if (!isNpc(id)) return ''
  const m = Object.prototype.hasOwnProperty.call(MENTORS, id) ? MENTORS[id] : ''
  return isNpc(m) ? m : ''
}

/** 历代师父（不含自己，去重防环） */
export function ancestorOf(id: unknown): string[] {
  if (!isNpc(id)) return []
  const out: string[] = []
  const seen = new Set<string>([id])
  let cur = masterOf(id)
  while (cur && !seen.has(cur)) {
    out.push(cur)
    seen.add(cur)
    cur = masterOf(cur)
  }
  return out
}

/** 从自己开始的完整师承链 */
export function chainOf(id: unknown): string[] {
  if (!isNpc(id)) return []
  return [id, ...ancestorOf(id)]
}

/** 师承深度 */
export function mentorDepth(id: unknown): number {
  return ancestorOf(id).length
}

/** 一行可读，未知给空串 */
export function mentorLine(id: unknown): string {
  if (!isNpc(id)) return ''
  const chain = chainOf(id)
  return chain.length > 1 ? chain.join('←师承←') : `${id}：无师承`
}
