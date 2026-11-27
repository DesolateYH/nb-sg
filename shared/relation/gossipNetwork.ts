/**
 * NPC 八卦网 —— 谁在议论谁、说得准不准，纯数据从固定名录派生。
 *
 * 纯数据、不进协议存档。八卦与可信度 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Gossip {
  about: string
  text: string
  reliability: number
}

export const GOSSIP: Record<string, Gossip[]> = {
  huolang: [
    { about: 'tiejiang', text: '铁匠年轻时进过乱石岗。', reliability: 70 },
    { about: 'xuanshangpai', text: '告示牌老人夜里去碑林抄字。', reliability: 50 },
  ],
  tiejiang: [
    { about: 'huolang', text: '货郎的秤其实比谁都准。', reliability: 80 },
    { about: 'xuanshangpai', text: '板上的字多半是他念给人听的。', reliability: 60 },
  ],
  xuanshangpai: [
    { about: 'huolang', text: '货郎替旅人念错过一回价。', reliability: 40 },
    { about: 'tiejiang', text: '铁匠的炉子夜里也生火。', reliability: 55 },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const copy = (g: Gossip): Gossip => ({ ...g })

/** 某来源散布的八卦（副本） */
export function gossipFrom(source: unknown): Gossip[] {
  if (!isNpc(source) || !GOSSIP[source]) return []
  return GOSSIP[source].map(copy)
}

/** 议论某人的八卦（副本） */
export function gossipAbout(target: unknown): Gossip[] {
  if (!isNpc(target)) return []
  const out: Gossip[] = []
  for (const list of Object.values(GOSSIP)) {
    for (const g of list) if (g.about === target) out.push(copy(g))
  }
  return out
}

/** 该来源八卦的平均可信度 */
export function reliabilityOf(source: unknown): number {
  const list = gossipFrom(source)
  if (!list.length) return 0
  return list.reduce((s, g) => s + g.reliability, 0) / list.length
}

/** 该来源议论的对象（去重） */
export function gossipTargets(source: unknown): string[] {
  return [...new Set(gossipFrom(source).map((g) => g.about))]
}

/** 一行可读，未知给空串 */
export function gossipLine(source: unknown): string {
  const list = gossipFrom(source)
  return list.length ? list.map((g) => g.text).join(' ') : ''
}
