/**
 * 走私路 —— 驿站之间的暗路，端点从 WAYSTATIONS 现取并守门。
 *
 * ⚠ 路线、风险与报酬 demo 自创。纯数据、不进协议存档。
 */
import { WAYSTATIONS } from '../waystation'

export interface SmuggleRoute {
  id: string
  from: string
  to: string
  risk: number
  pay: number
}

const IDS = new Set<string>(WAYSTATIONS.map((w) => w.id))

export const ROUTES: readonly SmuggleRoute[] = [
  { id: 'cun-xigu', from: 'cun', to: 'xigu1', risk: 2, pay: 60 },
  { id: 'xigu-guji', from: 'xigu2', to: 'guji2', risk: 5, pay: 180 },
].filter((r) => IDS.has(r.from) && IDS.has(r.to))

const BY_ID = new Map<string, SmuggleRoute>(ROUTES.map((r) => [r.id, r]))

const find = (id: unknown): SmuggleRoute | null => {
  if (typeof id !== 'string') return null
  const r = BY_ID.get(id)
  return r ? { ...r } : null
}

/** 路线（副本），未知给 null */
export function routeOf(id: unknown): SmuggleRoute | null {
  return find(id)
}

/** 路线风险等级 */
export function routeRisk(id: unknown): number {
  const r = find(id)
  return r ? r.risk : 0
}

/** 跑 n 趟的报酬，坏趟数给 0 */
export function routeReward(id: unknown, times: number): number {
  const r = find(id)
  if (!r || !Number.isFinite(times) || times < 0 || !Number.isInteger(times)) return 0
  return r.pay * times
}

/** 全部路线 id */
export function routeIds(): string[] {
  return ROUTES.map((r) => r.id)
}

/** 一行可读，未知给空串 */
export function routeLine(id: unknown): string {
  const r = find(id)
  return r ? `${r.from}→${r.to}（风险 ${r.risk}，${r.pay} 五铢）` : ''
}
