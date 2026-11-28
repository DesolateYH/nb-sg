/**
 * 仇怨图谱 —— 从仇怨账现算无向图，给出可达、最短链与直接仇家。
 *
 * 纯数据、不进协议存档。边直接复用 grudgeLedger 的旧怨条目，不另抄。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'
import { GRUDGES } from '../jianghu/grudgeLedger'

export const FEUD_EDGES: readonly (readonly [string, string])[] = GRUDGES.map((g) => [g.a, g.b])

const IDS = NPC_PROFILES.map((p) => p.id)
const KNOWN = new Set<string>(IDS)
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)

const neighbors = (id: string): string[] => {
  const out: string[] = []
  for (const [a, b] of FEUD_EDGES) {
    if (a === id) out.push(b)
    else if (b === id) out.push(a)
  }
  return out
}

/** 直接仇家列表，未知给空数组 */
export function feudNeighbors(id: unknown): string[] {
  if (!isNpc(id)) return []
  return neighbors(id)
}

/** 是否直接结仇 */
export function isInFeud(a: unknown, b: unknown): boolean {
  if (!isNpc(a) || !isNpc(b) || a === b) return false
  return neighbors(a).includes(b)
}

/** 从起点可达的全部节点（含自身），未知给空数组 */
export function feudReach(start: unknown): string[] {
  if (!isNpc(start)) return []
  const seen = new Set<string>([start])
  const queue = [start]
  while (queue.length) {
    const cur = queue.shift()!
    for (const next of neighbors(cur)) {
      if (seen.has(next)) continue
      seen.add(next)
      queue.push(next)
    }
  }
  return [...seen]
}

/** 最短仇怨链（含两端），不可达给空数组 */
export function feudChain(from: unknown, to: unknown): string[] {
  if (!isNpc(from) || !isNpc(to)) return []
  if (from === to) return [from]
  const seen = new Set<string>([from])
  const queue: string[][] = [[from]]
  while (queue.length) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    for (const next of neighbors(last)) {
      if (next === to) return [...path, next]
      if (seen.has(next)) continue
      seen.add(next)
      queue.push([...path, next])
    }
  }
  return []
}

/** 最短仇怨距离（边数），不可达给 -1 */
export function feudDistance(from: unknown, to: unknown): number {
  const chain = feudChain(from, to)
  return chain.length ? chain.length - 1 : -1
}
