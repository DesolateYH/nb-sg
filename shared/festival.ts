import { TICK_RATE } from './constants'
import { rampEase } from './weather'

/**
 * 限时活动 —— 把「世界事件时刻表」从一句叙事升级为真正改收益的玩法。
 *
 * 与天气/稀有精英同一套论证：从 tick 现算、两端同值、**不进协议**。
 * 服务端用它决定经验/悬赏/采集的倍率，客户端用同一个 tick 显示活动横幅，
 * 不存在"服务器在双倍、客户端显示平时"。倍率在开场的 10 秒与收尾的 10 秒
 * 平滑升降（复用天气那条 smootherstep），换场那一刻连续，不会突然跳一下。
 *
 * ⚠ 活动名、周期、档位与倍率全部 demo 自创：官方没有这套限时活动系统。
 * 量级压在"值得改路线、但不颠覆经济"：双倍经验、悬赏 1.5 倍、采集双倍。
 */

export type FestivalId = 'doubleExp' | 'bountyBonus' | 'gatherBounty'

/** 轮换顺序，顺序即槽位顺序。`null` 是空档 —— 大事不能天天有 */
export const FESTIVAL_IDS: FestivalId[] = ['doubleExp', 'bountyBonus', 'gatherBounty']

export const FESTIVAL = {
  /** 一个槽位多长（秒）。3 分钟：够跑一趟，又不至于一成不变 */
  slotS: 180,
  /** 开场/收尾各渐变多少秒 */
  rampS: 10,
} as const

/** 槽位表。三个活动各占一个槽，其余是空档，表长 6 读起来不成规律 */
export const FESTIVAL_CYCLE: (FestivalId | null)[] = [
  'doubleExp', null, 'bountyBonus', null, 'gatherBounty', null,
]

const NAME: Record<FestivalId, string> = {
  doubleExp: '修业良机',
  bountyBonus: '悬赏加急',
  gatherBounty: '山货丰收',
}

/** 满强度时各条线的倍率。没被活动点到的线恒为 1 */
const FULL: Record<FestivalId, { exp: number; bounty: number; gather: number }> = {
  doubleExp: { exp: 2, bounty: 1, gather: 1 },
  bountyBonus: { exp: 1, bounty: 1.5, gather: 1 },
  gatherBounty: { exp: 1, bounty: 1, gather: 2 },
}

export function festivalName(id: FestivalId): string {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(NAME, id)
    ? NAME[id] : ''
}

interface SlotInfo {
  index: number
  intoS: number
}

function slotAt(tick: number): SlotInfo | null {
  if (!Number.isFinite(tick)) return null
  const period = TICK_RATE * FESTIVAL.slotS
  const total = Math.floor(((tick % (period * FESTIVAL_CYCLE.length)) + period * FESTIVAL_CYCLE.length)
    % (period * FESTIVAL_CYCLE.length))
  return { index: Math.floor(total / period), intoS: (total % period) / TICK_RATE }
}

/** 槽位里的渐变权重：两头 0、中间 1，换场连续 */
function weight(intoS: number): number {
  const ramp = FESTIVAL.rampS
  if (intoS < ramp) return rampEase(intoS / ramp)
  if (intoS > FESTIVAL.slotS - ramp) return rampEase((FESTIVAL.slotS - intoS) / ramp)
  return 1
}

export interface Festival {
  id: FestivalId
  name: string
  /** 这一槽还剩多少整秒 */
  remainS: number
}

/** 这一刻在办哪个活动；空档/坏 tick 返回 null */
export function festivalAt(tick: number): Festival | null {
  const s = slotAt(tick)
  if (!s) return null
  const id = FESTIVAL_CYCLE[s.index]
  if (id === null) return null
  return {
    id,
    name: festivalName(id),
    remainS: FESTIVAL.slotS - Math.floor(s.intoS),
  }
}

function mulOf(tick: number, key: 'exp' | 'bounty' | 'gather'): number {
  const s = slotAt(tick)
  if (!s) return 1
  const id = FESTIVAL_CYCLE[s.index]
  if (id === null) return 1
  const full = FULL[id][key]
  return 1 + (full - 1) * weight(s.intoS)
}

export function festivalExpMul(tick: number): number { return mulOf(tick, 'exp') }
export function festivalBountyMul(tick: number): number { return mulOf(tick, 'bounty') }
export function festivalGatherMul(tick: number): number { return mulOf(tick, 'gather') }
