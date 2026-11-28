/**
 * NPC 节庆祝愿 —— 限时活动里每人说的一句吉利话，纯数据。
 *
 * ⚠ 祝愿 demo 自创。不进协议存档。
 */
import { FESTIVAL_IDS, type FestivalId } from '../festival'
import { NPC_PROFILES } from './npcIdentity'

const FEST = new Set<string>(FESTIVAL_IDS)

export const WISHES: Record<string, Record<FestivalId, string>> = {
  huolang: {
    doubleExp: '愿你修业一日千里。',
    bountyBonus: '愿你接的活都顺顺当当。',
    gatherBounty: '愿你山货满筐。',
  },
  tiejiang: {
    doubleExp: '愿你练功有成。',
    bountyBonus: '愿你出手又快又准。',
    gatherBounty: '愿你寻得好矿。',
  },
  xuanshangpai: {
    doubleExp: '愿你早日学成。',
    bountyBonus: '愿你交差顺利。',
    gatherBounty: '愿你满载而归。',
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, fest: unknown): string => {
  if (!isNpc(id) || typeof fest !== 'string' || !FEST.has(fest)) return ''
  const table = WISHES[id]
  return table && Object.prototype.hasOwnProperty.call(table, fest) ? table[fest as FestivalId] : ''
}

/** 祝愿文字，未知给空串 */
export function wishOf(id: unknown, fest: unknown): string {
  return find(id, fest)
}

/** 该 NPC 有祝愿的节庆 */
export function wishFestivals(id: unknown): string[] {
  if (!isNpc(id) || !WISHES[id]) return []
  return FESTIVAL_IDS.filter((f) => !!WISHES[id][f])
}

/** 祝愿数 */
export function wishCount(id: unknown): number {
  return wishFestivals(id).length
}

/** 是否某人的祝愿 */
export function isWish(id: unknown, text: unknown): boolean {
  if (typeof text !== 'string') return false
  return wishFestivals(id).some((f) => find(id, f) === text)
}

/** 一行可读，未知给空串 */
export function wishLine(id: unknown, fest: unknown): string {
  const text = find(id, fest)
  return text ? `${id}：${text}` : ''
}
