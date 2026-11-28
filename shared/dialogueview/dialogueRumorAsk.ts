/**
 * NPC 打听传闻 —— 找人问消息要花多少钱，纯数据。
 *
 * ⚠ 文案与价钱 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Ask {
  text: string
  cost: number
}

export const ASKS: Record<string, Ask> = {
  huolang: { text: '谷外近来有什么新鲜事？', cost: 10 },
  tiejiang: { text: '乱石岗那边的矿怎样？', cost: 25 },
  xuanshangpai: { text: '告示上最远的活是哪儿？', cost: 5 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): Ask | null => {
  if (!isNpc(id) || !ASKS[id]) return null
  return { ...ASKS[id] }
}

/** 打听条目（副本），未知给 null */
export function askOf(id: unknown): Ask | null {
  return find(id)
}

/** 打听文字，未知给空串 */
export function askLine(id: unknown): string {
  const a = find(id)
  return a ? a.text : ''
}

/** 打听花费，未知给 0 */
export function askCost(id: unknown): number {
  const a = find(id)
  return a ? a.cost : 0
}

/** 钱够才能打听 */
export function canAskRumor(id: unknown, wuzhu: number): boolean {
  const a = find(id)
  return !!a && Number.isFinite(wuzhu) && wuzhu >= a.cost && Number.isInteger(wuzhu)
}

/** 全部 NPC id */
export function askIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}
