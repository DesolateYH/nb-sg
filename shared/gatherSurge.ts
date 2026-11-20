import { GATHER_RESPAWN_S } from './gather'
import { festivalGatherMul } from './festival'
import { worldEventAt } from './worldEvent'

/**
 * 资源刷新热潮 —— 把「商队过境」那层世界事件与「山货丰收」限时活动
 * 从叙事升级为真正改采集节奏的玩法。
 *
 * 从 tick 现算、两端同值、**不进协议**：服务端用它决定采集点的冷却与实际
 * 产量，客户端用同一个 tick 画"这里正在丰收"的提示。它不新增采集点、不改
 * 协议字段，只是复用已有的 GATHER_RESPAWN_S 与产量口径。
 *
 * 两条来源叠加时取"更快的刷新"与"更高的产量"，不做乘法 —— 双重加成会
 * 把刷新压到 9 秒以下，采集就变成站着不动的刷子，反而顶掉打怪的理由。
 *
 * ⚠ 倍率与来源规则全部 demo 自创：官方没有资源热潮系统。
 */

export const GATHER_SURGE = {
  /** 山货丰收时冷却缩到一半 */
  festivalRespawnMul: 0.5,
  /** 商队过境时冷却缩到六成 */
  caravanRespawnMul: 0.6,
  /** 商队过境时产量倍率（山货丰收的倍率来自 festival 模块） */
  caravanYieldMul: 1.5,
} as const

export interface GatherSurge {
  active: boolean
  /** 冷却倍率，(0,1]，越小刷得越快 */
  respawnMul: number
  /** 产量倍率，>= 1 */
  yieldMul: number
  /** 一句中文来源，空闲时为空串 */
  source: string
}

const IDLE: GatherSurge = { active: false, respawnMul: 1, yieldMul: 1, source: '' }

export function gatherSurgeAt(tick: number): GatherSurge {
  const festivalMul = festivalGatherMul(tick)
  const byFestival = festivalMul > 1
  const byCaravan = Number.isFinite(tick) && worldEventAt(tick).id === 'caravan'
  if (!byFestival && !byCaravan) return { ...IDLE }

  const respawnMul = Math.min(
    byFestival ? GATHER_SURGE.festivalRespawnMul : 1,
    byCaravan ? GATHER_SURGE.caravanRespawnMul : 1,
  )
  const yieldMul = Math.max(
    byFestival ? festivalMul : 1,
    byCaravan ? GATHER_SURGE.caravanYieldMul : 1,
  )
  const source = byFestival && byCaravan
    ? '山货丰收 · 商队过境'
    : byFestival ? '山货丰收' : '商队过境'
  return { active: true, respawnMul, yieldMul, source }
}

export function isGatherSurge(tick: number): boolean {
  return gatherSurgeAt(tick).active
}

/** 这一刻采集点的实际刷新秒数。坏基准退化成 45 秒，不漏 NaN */
export function gatherRespawnS(tick: number, base = GATHER_RESPAWN_S): number {
  const b = Number.isFinite(base) && base > 0 ? base : GATHER_RESPAWN_S
  return b * gatherSurgeAt(tick).respawnMul
}

export function gatherYieldMul(tick: number): number {
  return gatherSurgeAt(tick).yieldMul
}
