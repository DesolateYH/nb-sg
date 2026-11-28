/**
 * NPC 举荐 —— 声望够时 NPC 会举荐你去做什么，纯数据。
 *
 * ⚠ 举荐目标与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from './npcIdentity'

export interface Recommend {
  target: string
  minRep: number
}

export const RECOMMENDS: Record<string, Recommend> = {
  huolang: { target: '走一趟溪谷的货路', minRep: 10 },
  tiejiang: { target: '去乱石岗寻赤铁矿', minRep: 20 },
  xuanshangpai: { target: '接一张远道的悬赏', minRep: 15 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

/** 举荐条目（副本），未知给 null */
export function recommendOf(id: unknown): Recommend | null {
  if (!isNpc(id) || !RECOMMENDS[id]) return null
  return { ...RECOMMENDS[id] }
}

/** 举荐分数（声望减门槛，未达标为 0） */
export function recommendScore(id: unknown, rep: number): number {
  const r = recommendOf(id)
  if (!r) return 0
  const value = clean(rep)
  return value < 0 ? 0 : Math.max(0, value - r.minRep)
}

/** 是否已获举荐 */
export function isRecommended(id: unknown, rep: number): boolean {
  const r = recommendOf(id)
  return !!r && clean(rep) >= r.minRep
}

/** 举荐目标：传 id 则只列该 NPC 的，不传列全部 */
export function recommendTargets(id?: unknown): string[] {
  if (id !== undefined) {
    const r = recommendOf(id)
    return r ? [r.target] : []
  }
  return Object.values(RECOMMENDS).map((r) => r.target)
}

/** 一行可读，未知给空串 */
export function recommendLine(id: unknown, rep: number): string {
  const r = recommendOf(id)
  if (!r) return ''
  return `${id}举荐：${r.target}（声望 ${r.minRep}，当前 ${recommendScore(id, rep)}）`
}
