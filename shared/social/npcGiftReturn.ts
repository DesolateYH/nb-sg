/**
 * NPC 回礼 —— 好感够了对方会回赠点什么，纯数据。
 *
 * ⚠ 回礼与门槛 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface GiftReturn {
  item: string
  text: string
  minFavor: number
}

export const RETURNS: Record<string, GiftReturn> = {
  huolang: { item: 'jinchuangyao', text: '回你一瓶药，拿着。', minFavor: 6 },
  tiejiang: { item: 'tieding', text: '打剩的铁钉，送你。', minFavor: 10 },
  xuanshangpai: { item: 'huichengfu', text: '一张旧回城符，备着。', minFavor: 8 },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown): GiftReturn | null => {
  if (!isNpc(id) || !RETURNS[id]) return null
  return { ...RETURNS[id] }
}

/** 回礼（副本），未知给 null */
export function returnOf(id: unknown): GiftReturn | null {
  return find(id)
}

/** 是否已回礼（好感够） */
export function isReturned(id: unknown, favor: number): boolean {
  const r = find(id)
  return !!r && Number.isFinite(favor) && favor >= r.minFavor && Number.isInteger(favor)
}

/** 全部 NPC id */
export function returnIds(): string[] {
  return NPC_PROFILES.map((p) => p.id)
}

/** 一行可读，未知给空串 */
export function returnLine(id: unknown): string {
  const r = find(id)
  return r ? `${r.text}（${r.item}）` : ''
}
