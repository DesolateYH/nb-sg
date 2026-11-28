/**
 * NPC 出行计划 —— 从哪座驿站出发、去哪座、走多久，站点从 WAYSTATIONS 守门。
 *
 * ⚠ 出发时刻与行程 demo 自创。纯数据、不进协议存档。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface TravelPlan {
  from: string
  to: string
  departTick: number
  travelTicks: number
}

const VALID = new Set<string>(WAYSTATIONS.map((w) => w.id))

const SEED: Record<string, TravelPlan> = {
  huolang: { from: 'cun', to: 'xigu1', departTick: 2000, travelTicks: 600 },
  tiejiang: { from: 'cun', to: 'guji1', departTick: 4000, travelTicks: 1200 },
  xuanshangpai: { from: 'cun', to: 'guji3', departTick: 6000, travelTicks: 1500 },
}

export const PLANS: Record<string, TravelPlan> = (() => {
  const out: Record<string, TravelPlan> = {}
  for (const p of NPC_PROFILES) {
    const plan = SEED[p.id]
    if (plan && VALID.has(plan.from) && VALID.has(plan.to)) out[p.id] = { ...plan }
  }
  return out
})()

const isNpc = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(PLANS, v)

const safe = (t: number): number =>
  Number.isFinite(t) && t >= 0 && Number.isInteger(t) ? t : -1

/** 出行计划（副本），未知给 null */
export function planOf(id: unknown): TravelPlan | null {
  return isNpc(id) ? { ...PLANS[id] } : null
}

/** 出发时刻，未知给 0 */
export function departureTick(id: unknown): number {
  return isNpc(id) ? PLANS[id].departTick : 0
}

/** 到达时刻：用传入的出发时刻，坏值退到计划出发时刻 */
export function arrivalTick(id: unknown, depart: number = -1): number {
  const plan = planOf(id)
  if (!plan) return 0
  const t = safe(depart)
  return (t < 0 ? plan.departTick : t) + plan.travelTicks
}

/** 全部终点 id */
export function planTargets(): string[] {
  return Object.values(PLANS).map((p) => p.to)
}

/** 一行可读，未知给空串 */
export function planLine(id: unknown): string {
  const plan = planOf(id)
  return plan ? `${plan.from}→${plan.to}，走 ${plan.travelTicks} tick` : ''
}
