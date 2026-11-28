/**
 * 情报网 —— NPC 之间传递消息的有向邻接图，从档案 id 守门。
 *
 * 跳数外部传入；纯数据、两端现算、不进协议存档。邻接关系 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)

/** 谁把消息传给谁 */
export const NETWORK: Record<string, readonly string[]> = {
  huolang: ['xuanshangpai', 'tiejiang'],
  tiejiang: ['huolang', 'xuanshangpai'],
  xuanshangpai: ['huolang', 'tiejiang'],
}

const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

/** 邻接节点（副本），未知给空数组 */
export function relaysOf(id: unknown): string[] {
  if (!isNpc(id) || !Object.prototype.hasOwnProperty.call(NETWORK, id)) return []
  return NETWORK[id].slice()
}

/** 是否有一条直传边 */
export function canRelay(from: unknown, to: unknown): boolean {
  if (!isNpc(from) || !isNpc(to) || from === to) return false
  return relaysOf(from).includes(to)
}

const cleanHops = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : 0

/** 从起点在 maxHops 跳内可触达的节点（含起点），未知起点给空数组 */
export function spreadInfo(start: unknown, maxHops: number): string[] {
  if (!isNpc(start)) return []
  const limit = cleanHops(maxHops)
  const seen = new Set<string>([start])
  let frontier = [start]
  for (let hop = 0; hop < limit; hop++) {
    const next: string[] = []
    for (const cur of frontier) {
      for (const to of relaysOf(cur)) {
        if (seen.has(to)) continue
        seen.add(to)
        next.push(to)
      }
    }
    if (!next.length) break
    frontier = next
  }
  return [...seen]
}

/** 最短传递跳数，不连通给 -1 */
export function networkDist(from: unknown, to: unknown): number {
  if (!isNpc(from) || !isNpc(to)) return -1
  if (from === to) return 0
  const seen = new Set<string>([from])
  let frontier = [from]
  let dist = 0
  while (frontier.length) {
    dist++
    const next: string[] = []
    for (const cur of frontier) {
      for (const to2 of relaysOf(cur)) {
        if (to2 === to) return dist
        if (seen.has(to2)) continue
        seen.add(to2)
        next.push(to2)
      }
    }
    frontier = next
  }
  return -1
}

/** 一行可读，未知给空串 */
export function networkLine(id: unknown): string {
  const relays = relaysOf(id)
  return relays.length ? `${id} → ${relays.join('、')}` : ''
}
