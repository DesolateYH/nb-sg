/**
 * NPC 节庆行为 —— 限时活动期间每人怎么做、心情如何、给什么节礼。
 *
 * 节庆 id 从 FESTIVAL_IDS 守门，节庆名从 festivalName 现取；纯数据、
 * 不进协议存档。行为与节礼 demo 自创。
 */
import { FESTIVAL_IDS, festivalName, type FestivalId } from '../festival'
import { NPC_PROFILES } from '../npc/npcIdentity'

interface FestLine {
  behavior: string
  gift: string
  mood: number
}

export const FESTIVAL_LINES: Record<string, Record<FestivalId, FestLine>> = {
  huolang: {
    doubleExp: { behavior: '摊上挂起「修业」的纸幡，货也多摆了两样。', gift: '一小包笋干', mood: 1 },
    bountyBonus: { behavior: '把告示上的赏钱又念了一遍，催人快接。', gift: '一张回城符', mood: 1 },
    gatherBounty: { behavior: '收山货出价高了两成，秤也看得松。', gift: '一把鲜笋', mood: 1 },
  },
  tiejiang: {
    doubleExp: { behavior: '炉火比平日旺，说趁活动多打几件。', gift: '一枚铁钉', mood: 1 },
    bountyBonus: { behavior: '打造价压了些，说悬赏赚得多。', gift: '一块边角铁', mood: 0 },
    gatherBounty: { behavior: '歇了炉，去崖边看有没有新矿。', gift: '一块赤铁矿碎', mood: 0 },
  },
  xuanshangpai: {
    doubleExp: { behavior: '把「修业」两个字念了三遍，说沾沾喜气。', gift: '一张旧告示', mood: 1 },
    bountyBonus: { behavior: '告示换得比平日勤，每张都多念两句。', gift: '一张加急告示', mood: 1 },
    gatherBounty: { behavior: '念叨山货丰收，说今年不愁吃。', gift: '一束干芦根', mood: 0 },
  },
}

const FEST_SET = new Set<string>(FESTIVAL_IDS)
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))

const lookup = (id: unknown, fest: unknown): FestLine | null => {
  if (typeof id !== 'string' || !KNOWN.has(id)) return null
  if (typeof fest !== 'string' || !FEST_SET.has(fest)) return null
  const table = FESTIVAL_LINES[id]
  const line = table && table[fest as FestivalId]
  return line ? { ...line } : null
}

export function festivalBehavior(id: unknown, fest: unknown): string {
  const line = lookup(id, fest)
  return line ? line.behavior : ''
}

export function festivalMood(id: unknown, fest: unknown): number {
  const line = lookup(id, fest)
  return line ? line.mood : 0
}

export function festivalGift(id: unknown, fest: unknown): string {
  const line = lookup(id, fest)
  return line ? line.gift : ''
}

export function festivalLine(id: unknown, fest: unknown): string {
  const line = lookup(id, fest)
  if (!line || typeof fest !== 'string') return ''
  return `${festivalName(fest as FestivalId)}：${line.behavior}`
}
