/**
 * NPC 节庆聚集 —— 节庆期间每人聚到哪儿，节庆 id 从 FESTIVAL_IDS 守门。
 *
 * ⚠ 地点分配 demo 自创。纯数据、不进协议存档。
 */
import { FESTIVAL_IDS, type FestivalId } from '../festival'
import { NPC_PROFILES } from '../npc/npcIdentity'

export const GATHER: Record<string, Record<FestivalId, string>> = {
  huolang: {
    doubleExp: '中心村口', bountyBonus: '告示牌前', gatherBounty: '溪谷渡口',
  },
  tiejiang: {
    doubleExp: '铁匠炉边', bountyBonus: '告示牌前', gatherBounty: '赤铁崖',
  },
  xuanshangpai: {
    doubleExp: '碑林入口', bountyBonus: '告示牌前', gatherBounty: '听溪亭',
  },
}

const FEST = new Set<string>(FESTIVAL_IDS)
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))

const find = (id: unknown, fest: unknown): string => {
  if (typeof id !== 'string' || !KNOWN.has(id)) return ''
  if (typeof fest !== 'string' || !FEST.has(fest)) return ''
  const table = GATHER[id]
  return table && table[fest as FestivalId] ? table[fest as FestivalId] : ''
}

/** 节庆期间该 NPC 的聚集地点，未知给空串 */
export function gatherOf(id: unknown, fest: unknown): string {
  return find(id, fest)
}

/** 是否真在过这个节 */
export function isGathering(id: unknown, fest: unknown): boolean {
  return find(id, fest) !== ''
}

/** 该 NPC 有聚集安排的节庆数 */
export function gatherCount(id: unknown): number {
  if (typeof id !== 'string' || !KNOWN.has(id)) return 0
  const table = GATHER[id]
  return table ? FESTIVAL_IDS.filter((f) => !!table[f]).length : 0
}

/** 全部聚集地点（去重） */
export function gatherSpots(): string[] {
  const out = new Set<string>()
  for (const table of Object.values(GATHER)) {
    for (const fest of FESTIVAL_IDS) if (table[fest]) out.add(table[fest])
  }
  return [...out]
}

/** 一行可读，未知给空串 */
export function gatherLine(id: unknown, fest: unknown): string {
  const spot = find(id, fest)
  return spot ? `${id}节庆时在${spot}` : ''
}
