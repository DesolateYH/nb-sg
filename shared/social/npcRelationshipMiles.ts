/**
 * 关系里程碑 —— 和某人相处到某个次数才发生的小事，纯数据。
 *
 * ⚠ 里程碑与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Mile {
  id: string
  text: string
  minTalks: number
}

export const MILES: Record<string, Mile[]> = {
  huolang: [
    { id: 'h1', text: '他第一次给你留了件好货。', minTalks: 3 },
    { id: 'h2', text: '他开始跟你讲谷外的路。', minTalks: 8 },
  ],
  tiejiang: [
    { id: 't1', text: '他让你碰了炉子。', minTalks: 4 },
    { id: 't2', text: '他讲起旧道那次塌方。', minTalks: 12 },
  ],
  xuanshangpai: [
    { id: 'x1', text: '他让你自己抄一张告示。', minTalks: 3 },
    { id: 'x2', text: '他指给你看刻「守」字的碑。', minTalks: 10 },
  ],
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const clean = (n: number): number =>
  Number.isFinite(n) && n >= 0 && Number.isInteger(n) ? n : 0
const copy = (m: Mile): Mile => ({ ...m })

/** 里程碑（副本），未知给 null */
export function mileOf(id: unknown, mileId: unknown): Mile | null {
  if (!isNpc(id) || typeof mileId !== 'string' || !MILES[id]) return null
  const m = MILES[id].find((row) => row.id === mileId)
  return m ? copy(m) : null
}

/** 交谈次数下已解锁的里程碑 id */
export function reachedMiles(id: unknown, talks: number): string[] {
  if (!isNpc(id) || !MILES[id]) return []
  const t = clean(talks)
  return MILES[id].filter((m) => m.minTalks <= t).map((m) => m.id)
}

/** 是否达成某里程碑 */
export function isReached(id: unknown, mileId: unknown, talks: number): boolean {
  if (typeof mileId !== 'string') return false
  return reachedMiles(id, talks).includes(mileId)
}

/** 里程碑 id 列表 */
export function mileIds(id: unknown): string[] {
  if (!isNpc(id) || !MILES[id]) return []
  return MILES[id].map((m) => m.id)
}

/** 一行可读，未知给空串 */
export function mileLine(id: unknown, mileId: unknown): string {
  const m = mileOf(id, mileId)
  return m ? m.text : ''
}
