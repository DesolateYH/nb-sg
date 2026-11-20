import { festivalAt, festivalExpMul } from './festival'
import { factionPowerAt, factionZoneAt, factionName } from './factionContest'
import type { Terrain } from './map'

/**
 * 事件参与奖励账本 —— 把前面几轮的动态玩法（限时活动、阵营争夺、世界 BOSS）
 * 汇总成一份可结算的奖励，纯派生、不进协议、不落存档。
 *
 * 服务端在交差/击杀/采集的结算点调它，把结果塞进已有的经验与五铢通道；
 * 客户端用同一个 tick 与参与计数画"这一下拿了多少"。倍率只作用在经验上，
 * 五铢按件计价不受活动影响 —— 否则双倍经验期间倒卖材料能印钱。
 *
 * 参与计数一律先洗成 [0, 1e6] 的整数，非有限/负数归零；倍率来自已验过的
 * festival/factionContest 纯函数，坏 tick 自然退成中性。
 *
 * ⚠ 各项单价全部 demo 自创：官方没有事件奖励账本。量级对齐悬赏
 * （一张悬赏 60~340 经验），避免刷事件比正经跑图还赚。
 */

export const EVENT_RATE = {
  kills: { exp: 2, wuzhu: 1 },
  elites: { exp: 30, wuzhu: 20 },
  gathered: { exp: 4, wuzhu: 2 },
  bounties: { exp: 25, wuzhu: 15 },
  bossHits: { exp: 8, wuzhu: 4 },
} as const

export interface EventParticipation {
  kills?: number
  elites?: number
  gathered?: number
  bounties?: number
  bossHits?: number
}

export interface EventReward {
  exp: number
  wuzhu: number
  /** 生效的倍率来源，可画进结算飘字 */
  sources: string[]
}

function clean(v: number | undefined): number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0
    ? Math.min(1e6, Math.floor(v)) : 0
}

export function eventRewardFor(
  tick: number,
  _level: number,
  participation: EventParticipation,
  zone?: Terrain,
): EventReward {
  const p = participation ?? {}
  let baseExp = 0
  let wuzhu = 0
  for (const key of Object.keys(EVENT_RATE) as (keyof typeof EVENT_RATE)[]) {
    const n = clean(p[key])
    baseExp += n * EVENT_RATE[key].exp
    wuzhu += n * EVENT_RATE[key].wuzhu
  }

  // 没参与就没有结算，也别在飘字里挂一串没生效的倍率
  if (baseExp === 0 && wuzhu === 0) return { exp: 0, wuzhu: 0, sources: [] }

  const festivalMul = festivalExpMul(tick)
  const hold = zone !== undefined ? factionZoneAt(tick, zone) : null
  const power = hold ? factionPowerAt(tick, hold.holder) : null
  const factionMul = power ? power.expMul : 1

  const sources: string[] = []
  const f = festivalAt(tick)
  if (f && festivalMul > 1) sources.push(`${f.name} ×${festivalMul.toFixed(2)}`)
  if (power && power.zones > 0 && hold) {
    sources.push(`${factionName(hold.holder)}国国力 ×${factionMul.toFixed(2)}`)
  }

  return {
    exp: Math.floor(baseExp * festivalMul * factionMul),
    wuzhu,
    sources,
  }
}
