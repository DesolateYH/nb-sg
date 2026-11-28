/**
 * NPC 招呼语 —— 按游戏内时段与交谈次数换开场白。
 *
 * 时段由 tick 现算（两端同值），交谈次数外部传入（与探索进度同口径）。
 * 纯数据、不进协议存档。
 *
 * ⚠ 时段长度与全部台词 demo 自创。
 */
import { NPCS } from '../npc'

export type TimeBand = 'day' | 'dusk' | 'night'

/** 一日 86400 tick；时段比例 demo 自创 */
export const DAY_TICKS = 86400

export const GREETINGS: Record<string, Record<TimeBand, string>> = {
  huolang: {
    day: '天亮了，摊子刚支起来，来看看货？',
    dusk: '日头偏西，趁天亮挑几样吧。',
    night: '这个点儿还出来？我正要收摊呢。',
  },
  tiejiang: {
    day: '炉子旺着，有活儿趁早拿来。',
    dusk: '火快压了，明早再来吧。',
    night: '夜里不生火，有事明天说。',
  },
  xuanshangpai: {
    day: '告示新贴的，你瞧瞧有没有能接的。',
    dusk: '天要黑了，看告示得凑近点。',
    night: '夜里风大，别把木牌上的字吹没了。',
  },
}

const FAMILIAR: Record<string, string> = {
  huolang: '又来啦？今天想看点什么，自己挑。',
  tiejiang: '来了？炉子给你留着火。',
  xuanshangpai: '又来了？这几张告示你都熟了。',
}

const isNpc = (id: unknown): id is string =>
  typeof id === 'string' && Object.prototype.hasOwnProperty.call(GREETINGS, id)

const safeTick = (tick: number): number =>
  Number.isFinite(tick) && tick >= 0 && Number.isInteger(tick) ? tick : 0

/** tick 落在哪个时段。非有限 / 负 / 小数退化到白天 */
export function timeBandOf(tick: number): TimeBand {
  const t = safeTick(tick) % DAY_TICKS
  const frac = t / DAY_TICKS
  if (frac < 0.6) return 'day'
  if (frac < 0.8) return 'dusk'
  return 'night'
}

/** 是否夜晚时段 */
export function isNightTick(tick: number): boolean {
  return timeBandOf(tick) === 'night'
}

/** 按 NPC 与 tick 取招呼语，未知 NPC 给空串 */
export function greetingOf(npcId: unknown, tick: number): string {
  if (!isNpc(npcId)) return ''
  return GREETINGS[npcId][timeBandOf(tick)]
}

/** 交谈次数够多时改口，否则用时段招呼语 */
export function greetingForTalks(npcId: unknown, tick: number, talks: number): string {
  if (!isNpc(npcId)) return ''
  const n = Number.isSafeInteger(talks) && talks >= 0 ? talks : 0
  if (n >= 3 && Object.prototype.hasOwnProperty.call(FAMILIAR, npcId)) return FAMILIAR[npcId]
  return greetingOf(npcId, tick)
}

/** 一行可读：「姓名：招呼语」，未知给空串 */
export function greetingLine(npcId: unknown, tick: number): string {
  if (!isNpc(npcId)) return ''
  const name = NPCS.find((n) => n.id === npcId)!.name
  return `${name}：${greetingOf(npcId, tick)}`
}
