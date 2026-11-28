/**
 * NPC 天气反应 —— 四种天气下每人怎么说、心情如何、给玩家什么提示。
 *
 * 天气 id 固定名录守门；纯数据、不进协议存档。台词与提示 demo 自创。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const WEATHERS: readonly string[] = ['rain', 'snow', 'fog', 'wind'] as const

interface Reaction {
  text: string
  mood: number
  tip: string
}

const TABLE: Record<string, Record<string, Reaction>> = {
  huolang: {
    rain: { text: '下雨路滑，货挑子裹紧了。', mood: -1, tip: '买张回城符省得淋雨。' },
    snow: { text: '落雪天，摊子都快冻僵了。', mood: -1, tip: '热药在柜底，自己拿。' },
    fog: { text: '雾大，看不清来人。', mood: 0, tip: '认路的话别走岔了。' },
    wind: { text: '风大，摊布都吹翻了。', mood: 0, tip: '买东西抓紧，一会儿收摊。' },
  },
  tiejiang: {
    rain: { text: '潮气重，炉火得压着点。', mood: -1, tip: '今日打造慢些。' },
    snow: { text: '雪天炉子反倒好烧。', mood: 1, tip: '材料齐就来，炉温正好。' },
    fog: { text: '雾里看矿脉，看不真切。', mood: 0, tip: '等雾散再出门。' },
    wind: { text: '风灌进炉口，火苗乱窜。', mood: -1, tip: '今日别来打造。' },
  },
  xuanshangpai: {
    rain: { text: '木牌淋湿了，字要糊。', mood: -1, tip: '看告示凑近些。' },
    snow: { text: '雪盖住了告示，我扫了半天。', mood: 0, tip: '我念给你听。' },
    fog: { text: '雾大，告示都看不清。', mood: 0, tip: '明早再看。' },
    wind: { text: '风把告示吹跑了两张。', mood: -1, tip: '回头补上再贴。' },
  },
}

const SET = new Set<string>(WEATHERS)
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))

const lookup = (id: unknown, weather: unknown): Reaction | null => {
  if (typeof id !== 'string' || !KNOWN.has(id)) return null
  if (typeof weather !== 'string' || !SET.has(weather)) return null
  const r = TABLE[id] && TABLE[id][weather]
  return r ? { ...r } : null
}

export function weatherResponse(id: unknown, weather: unknown): string {
  const r = lookup(id, weather)
  return r ? r.text : ''
}

export function weatherMood(id: unknown, weather: unknown): number {
  const r = lookup(id, weather)
  return r ? r.mood : 0
}

export function weatherTip(id: unknown, weather: unknown): string {
  const r = lookup(id, weather)
  return r ? r.tip : ''
}

export function weatherIds(id: unknown): string[] {
  if (typeof id !== 'string' || !KNOWN.has(id)) return []
  return WEATHERS.filter((w) => TABLE[id] && Object.prototype.hasOwnProperty.call(TABLE[id], w)).slice()
}

export function weatherLine(id: unknown, weather: unknown): string {
  if (typeof id !== 'string' || !KNOWN.has(id)) return ''
  const name = NPC_PROFILES.find((p) => p.id === id)!.name
  const text = weatherResponse(id, weather)
  return text ? `${name}：${text}` : ''
}
