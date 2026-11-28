/**
 * 传闻出处 —— 一条消息最初从谁那儿、在哪儿传出来，纯数据。
 *
 * ⚠ 出处与可信度 demo 自创。不进协议存档。
 */
import { NPC_PROFILES } from '../npc/npcIdentity'

export interface Origin {
  source: string
  place: string
  reliability: number
}

const IDS = new Set<string>(NPC_PROFILES.map((p) => p.id))

export const ORIGINS: Record<string, Origin> = {
  '旧道': { source: 'tiejiang', place: '赤铁崖', reliability: 70 },
  '残玉': { source: 'huolang', place: '溪谷渡口', reliability: 50 },
  '守字碑': { source: 'xuanshangpai', place: '残碑林', reliability: 80 },
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(ORIGINS, v)
  && IDS.has(ORIGINS[v].source)

const find = (id: unknown): Origin | null => has(id) ? { ...ORIGINS[id] } : null

/** 出处（副本），未知给 null */
export function originOf(id: unknown): Origin | null {
  return find(id)
}

/** 出处可信度，未知给 0 */
export function originReliability(id: unknown): number {
  const o = find(id)
  return o ? o.reliability : 0
}

/** 是否真实传闻 */
export function isOrigin(id: unknown): boolean {
  return has(id)
}

/** 全部传闻 id */
export function originRumors(): string[] {
  return Object.keys(ORIGINS).filter(has)
}

/** 一行可读，未知给空串 */
export function originLine(id: unknown): string {
  const o = find(id)
  return o ? `${o.place}传出来的（可信 ${o.reliability}）` : ''
}
