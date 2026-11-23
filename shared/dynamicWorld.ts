import { factionName, factionPowerAt, factionZoneAt, type FactionPower, type ZoneHold } from './factionContest'
import { festivalAt, type Festival } from './festival'
import { gatherSurgeAt, type GatherSurge } from './gatherSurge'
import { lightningAt, type LightningBolt } from './lightning'
import type { Terrain } from './map'
import { weatherAt, weatherName } from './weather'
import { weatherEffectAt, type WeatherEffect } from './weatherEffect'
import { worldBossAt, type WorldBoss } from './worldBoss'
import { eventBroadcastAt } from './eventBroadcast'

/**
 * 动态世界总览 —— 前面九个派生模块的唯一入口。
 *
 * 一张 HUD 要同时显示天气、BOSS、活动、热潮、归属，若每个控件各调各的函数，
 * 很容易出现"这里读 tick+1、那里读 tick"的错位。这里把同一 tick 的所有派生
 * 状态聚成一包，两端各算各的必然同值。**不进协议、不落存档** —— 它是已有
 * 纯函数的组合，不是新的世界状态；服务端要真正落雷/刷 BOSS 仍需走现有结算
 * 通道，那部分世界状态同步留待 DEFERRED.md。
 *
 * ⚠ 文案与聚合口径 demo 自创：官方没有这套动态世界系统。
 */

export interface DynamicWorld {
  tick: number
  weather: WeatherEffect
  lightning: LightningBolt | null
  boss: WorldBoss | null
  festival: Festival | null
  gather: GatherSurge
  faction: ZoneHold | null
  factionPower: FactionPower
  broadcasts: string[]
}

/**
 * 这一刻的动态世界。zone 省略时不算阵营归属（国力退成中性）。
 * 坏 tick 不抛：各字段各自退化成中性，与单模块行为一致。
 */
export function dynamicWorldAt(tick: number, zone?: Terrain): DynamicWorld {
  const hold = zone !== undefined ? factionZoneAt(tick, zone) : null
  return {
    tick,
    weather: weatherEffectAt(tick),
    lightning: lightningAt(tick),
    boss: worldBossAt(tick),
    festival: festivalAt(tick),
    gather: gatherSurgeAt(tick),
    faction: hold,
    factionPower: hold ? factionPowerAt(tick, hold.holder) : neutralPower(),
    broadcasts: eventBroadcastAt(tick),
  }
}

function neutralPower(): FactionPower {
  return { zones: 0, expMul: 1, dmgMul: 1 }
}

/** 一句可画的状态行：天气 · BOSS · 活动 · 归属。坏 tick 退成「晴」 */
export function dynamicWorldSummary(tick: number, zone?: Terrain): string {
  const parts: string[] = [weatherName(weatherAt(tick).id)]
  const boss = worldBossAt(tick)
  if (boss) parts.push(boss.name)
  const fest = festivalAt(tick)
  if (fest) parts.push(fest.name)
  const hold = zone !== undefined ? factionZoneAt(tick, zone) : null
  if (hold) parts.push(`${factionName(hold.holder)}国`)
  return parts.join(' · ')
}
