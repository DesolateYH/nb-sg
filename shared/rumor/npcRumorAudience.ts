/**
 * 传闻听众 —— 哪些 NPC 会听到哪条消息，纯数据。
 *
 * ⚠ 听众分配 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

const IDS = new Set<string>(NPC_PROFILES.map((p) => p.id))

export const AUDIENCE: Record<string, string[]> = {
  '旧道': ['tiejiang', 'xuanshangpai'],
  '残玉': ['huolang', 'xuanshangpai'],
  '守字碑': ['huolang', 'tiejiang', 'xuanshangpai'],
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(AUDIENCE, v)
const rows = (id: unknown): string[] =>
  has(id) ? AUDIENCE[id].filter((who) => IDS.has(who)) : []

/** 听众列表（副本），未知给空 */
export function audienceOf(id: unknown): string[] {
  return rows(id).slice()
}

/** 是否听到该传闻 */
export function hears(id: unknown, who: unknown): boolean {
  if (typeof who !== 'string') return false
  return rows(id).includes(who)
}

/** 听众数 */
export function audienceCount(id: unknown): number {
  return rows(id).length
}

/** 全部传闻 id */
export function audienceRumors(): string[] {
  return Object.keys(AUDIENCE)
}

/** 一行可读，未知给空串 */
export function audienceLine(id: unknown): string {
  const list = rows(id)
  return list.length ? `${id}：${list.join('、')}听过` : ''
}
