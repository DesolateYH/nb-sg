/**
 * NPC 赠礼婉拒 —— 送错东西时各人怎么推辞，纯数据。
 *
 * ⚠ 婉拒文案 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export const REFUSALS: Record<string, Record<string, string>> = {
  huolang: {
    xiaoducang: '毒囊我可不敢收，拿回去吧。',
    mj_zhenyuanruti: '秘籍我读不懂，你留着。',
  },
  tiejiang: {
    zhusun: '笋子我使不上，拿去换钱。',
    xiaoducang: '毒囊离炉子远点。',
  },
  xuanshangpai: {
    chitiekuang: '矿石搬不动，板前放不下。',
    huichengfu: '符你留着，我哪儿也不去。',
  },
}

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const find = (id: unknown, item: unknown): string => {
  if (!isNpc(id) || typeof item !== 'string') return ''
  const table = REFUSALS[id]
  return table && Object.prototype.hasOwnProperty.call(table, item) ? table[item] : ''
}

/** 婉拒文字，未知给空串 */
export function refusalOf(id: unknown, item: unknown): string {
  return find(id, item)
}

/** 会婉拒的物品 id */
export function refusalItems(id: unknown): string[] {
  if (!isNpc(id) || !REFUSALS[id]) return []
  return Object.keys(REFUSALS[id])
}

/** 婉拒条数 */
export function refusalCount(id: unknown): number {
  return refusalItems(id).length
}

/** 是否婉拒 */
export function isRefused(id: unknown, item: unknown): boolean {
  return find(id, item) !== ''
}

/** 一行可读，未知给空串 */
export function refusalLine(id: unknown, item: unknown): string {
  const text = find(id, item)
  return text ? `${id}：${text}` : ''
}
