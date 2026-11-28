/**
 * 关系串联 —— NPC 引荐链：谁能把话带到谁那里，好感够才肯引荐。
 *
 * 交谈次数外部传入；纯数据、不进协议存档。邻接与门槛 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

/** 谁能把话传给谁（有向） */
export const CHAIN: Record<string, readonly string[]> = {
  huolang: ['xuanshangpai', 'tiejiang'],
  tiejiang: ['huolang', 'xuanshangpai'],
  xuanshangpai: ['huolang', 'tiejiang'],
}

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 最短引荐路径（含两端），不可达给空数组 */
export function chainBetween(from: unknown, to: unknown): string[] {
  if (!isNpc(from) || !isNpc(to)) return []
  if (from === to) return [from]
  const seen = new Set<string>([from])
  const queue: string[][] = [[from]]
  while (queue.length) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    for (const next of CHAIN[last] ?? []) {
      if (next === to) return [...path, next]
      if (seen.has(next)) continue
      seen.add(next)
      queue.push([...path, next])
    }
  }
  return []
}

/** 引荐所需边数，不可达给 -1 */
export function chainLength(from: unknown, to: unknown): number {
  const path = chainBetween(from, to)
  return path.length ? path.length - 1 : -1
}

/** 链上节点（副本），未知给空数组 */
export function chainNodes(id: unknown): string[] {
  if (!isNpc(id)) return []
  return [id, ...(CHAIN[id] ?? [])]
}

/** 是否可引荐：链可达且两端好感达标 */
export function canIntroduce(from: unknown, to: unknown, c: { talks: number }): boolean {
  const path = chainBetween(from, to)
  if (!path.length) return false
  const talks = c && typeof c === 'object' ? c.talks : 0
  return Number.isFinite(talks) && talks >= 5 && Number.isInteger(talks)
}

/** 一行可读，未知给空串 */
export function chainText(from: unknown, to: unknown): string {
  const path = chainBetween(from, to)
  return path.length ? path.join('→') : ''
}
