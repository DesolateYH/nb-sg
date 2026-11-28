/**
 * NPC 事件反应 —— 世界事件发生时每人怎么说、态度是喜是忧。
 *
 * 事件 id 从固定名录守门；纯数据、不进协议存档。事件与台词 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const EVENTS: readonly string[] = ['rain', 'festival', 'boss', 'rumor'] as const

interface Reaction {
  text: string
  mood: number
}

const REACTIONS: Record<string, Record<string, Reaction>> = {
  huolang: {
    rain: { text: '下雨路滑，货挑子得裹紧。', mood: -1 },
    festival: { text: '过节人多，今天能多卖几件。', mood: 1 },
    boss: { text: '谷外闹得凶，进货的路怕是要断。', mood: -1 },
    rumor: { text: '又有新传闻？说给我听听。', mood: 1 },
  },
  tiejiang: {
    rain: { text: '潮气重，炉火得看紧。', mood: -1 },
    festival: { text: '节庆不生火，歇一天。', mood: 0 },
    boss: { text: '闹成这样，兵器该涨价了。', mood: 1 },
    rumor: { text: '传闻我听得多，真假难辨。', mood: 0 },
  },
  xuanshangpai: {
    rain: { text: '木牌淋湿了，字要糊。', mood: -1 },
    festival: { text: '过节贴张新告示，图个吉利。', mood: 1 },
    boss: { text: '外头闹事，告示又得多贴几张。', mood: 0 },
    rumor: { text: '我这儿的消息，比谁都快。', mood: 1 },
  },
}

const EVENT_SET = new Set<string>(EVENTS)
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))

const lookup = (id: unknown, event: unknown): Reaction | null => {
  if (typeof id !== 'string' || !KNOWN.has(id)) return null
  if (typeof event !== 'string' || !EVENT_SET.has(event)) return null
  const table = REACTIONS[id]
  const r = table && table[event]
  return r ? { ...r } : null
}

/** 反应台词，未知给空串 */
export function reactionOf(id: unknown, event: unknown): string {
  const r = lookup(id, event)
  return r ? r.text : ''
}

/** 态度 -1/0/1，未知给 0 */
export function reactionMood(id: unknown, event: unknown): number {
  const r = lookup(id, event)
  return r ? r.mood : 0
}

/** NPC 是否知道该事件 */
export function knowsEvent(id: unknown, event: unknown): boolean {
  return lookup(id, event) !== null
}

/** NPC 有反应的事件 id 列表 */
export function reactionIds(id: unknown): string[] {
  if (typeof id !== 'string' || !KNOWN.has(id)) return []
  const table = REACTIONS[id]
  return table ? EVENTS.filter((e) => Object.prototype.hasOwnProperty.call(table, e)).slice() : []
}

/** 一行可读，未知给空串 */
export function reactionLine(id: unknown, event: unknown): string {
  if (typeof id !== 'string' || !KNOWN.has(id)) return ''
  const name = NPC_PROFILES.find((p) => p.id === id)!.name
  const text = reactionOf(id, event)
  return text ? `${name}：${text}` : ''
}
