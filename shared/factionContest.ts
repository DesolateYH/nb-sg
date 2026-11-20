import { TICK_RATE } from './constants'
import type { Terrain } from './map'

/**
 * 阵营争夺 —— 给四带加一层"谁暂时占了这块地"的动态玩法。
 *
 * 从 tick 现算、两端同值、**不进协议**：服务端据它给对应阵营的经验/伤害
 * 加成，客户端据同一个 tick 在地图上画归属色。它不改地形、不改刷怪点、
 * 不新增字段，只是把已有的四带读成一块会被轮换占领的地。
 *
 * 归属按 (周期 + 地带序号) 取模三方，所以同一时刻各带不同主，且不会一起翻面
 * —— 整张图同一秒全换旗子读起来像 UI bug，不像有人打下来了。
 *
 * ⚠ 阵营名、周期、每带增益全部 demo 自创：官方没有开放世界阵营占领，
 * 量级压在"能微调选择，但不足以压过职业与等级差"（每带 2% 经验 / 1% 伤害）。
 */

export const FACTION_IDS = ['wei', 'shu', 'wu'] as const
export type FactionId = typeof FACTION_IDS[number]

/** 四带，顺序即轮换相位 */
export const ZONES: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

export const CONTEST = {
  /** 多久换一次旗（秒）。4 分钟：够打一趟，又不至于一成不变 */
  cycleS: 240,
  /** 每占一带给本国成员的经验倍率增量 */
  expPerZone: 0.02,
  /** 每占一带给本国成员的伤害倍率增量 */
  dmgPerZone: 0.01,
} as const

const NAME: Record<FactionId, string> = { wei: '魏', shu: '蜀', wu: '吴' }

export function factionName(id: FactionId): string {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(NAME, id)
    ? NAME[id] : ''
}

function cycleOf(tick: number): number {
  const period = TICK_RATE * CONTEST.cycleS
  const raw = Math.floor(tick / period)
  return ((raw % 1e9) + 1e9) % 1e9
}

export interface ZoneHold {
  holder: FactionId
  /** 这面旗还剩多少整秒 */
  remainS: number
}

/** 这一刻这一带归谁；坏 tick 或未知地带返回 null */
export function factionZoneAt(tick: number, zone: Terrain): ZoneHold | null {
  if (!Number.isFinite(tick)) return null
  const idx = ZONES.indexOf(zone)
  if (idx < 0) return null
  const period = TICK_RATE * CONTEST.cycleS
  const t = Math.floor(tick)
  const into = ((t % period) + period) % period
  const phase = cycleOf(tick) + idx
  const holder = FACTION_IDS[((phase % FACTION_IDS.length) + FACTION_IDS.length) % FACTION_IDS.length]
  return { holder, remainS: CONTEST.cycleS - Math.floor(into / TICK_RATE) }
}

export interface FactionPower {
  zones: number
  expMul: number
  dmgMul: number
}

const NEUTRAL: FactionPower = { zones: 0, expMul: 1, dmgMul: 1 }

/** 这一刻某阵营的国力：占了几带、对应倍率多少。未知阵营退成中性 */
export function factionPowerAt(tick: number, faction: FactionId): FactionPower {
  if (!Number.isFinite(tick)) return { ...NEUTRAL }
  if (typeof faction !== 'string' || !FACTION_IDS.includes(faction)) return { ...NEUTRAL }
  let zones = 0
  for (const z of ZONES) {
    if (factionZoneAt(tick, z)?.holder === faction) zones++
  }
  return {
    zones,
    expMul: 1 + zones * CONTEST.expPerZone,
    dmgMul: 1 + zones * CONTEST.dmgPerZone,
  }
}
