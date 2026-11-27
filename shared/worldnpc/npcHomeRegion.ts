/**
 * NPC 籍贯地域 —— 把身份档案的籍贯映射到世界地域，地域 id 从 REGIONS 守门。
 *
 * ⚠ 籍贯到地域的对应 demo 自创。纯数据、不进协议存档。
 */
import { REGIONS } from '../world/regions'
import { NPC_PROFILES } from '../npc/npcIdentity'

const REGION_IDS = new Set<string>(REGIONS.map((r) => r.id))

/** 籍贯 → 地域 */
const ORIGIN_REGION: Record<string, string> = {
  '巴郡': 'bamboo',
  '乱石岗': 'scree',
  '残碑林': 'ruins',
}

export const HOME_REGION: Record<string, string> = (() => {
  const out: Record<string, string> = {}
  for (const p of NPC_PROFILES) {
    const region = ORIGIN_REGION[p.origin]
    if (region && REGION_IDS.has(region)) out[p.id] = region
  }
  return out
})()

const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const isRegion = (v: unknown): v is string => typeof v === 'string' && REGION_IDS.has(v)

/** NPC 的籍贯地域 id，未知给空串 */
export function regionOfNpc(id: unknown): string {
  if (!isNpc(id)) return ''
  return Object.prototype.hasOwnProperty.call(HOME_REGION, id) ? HOME_REGION[id] : ''
}

/** 某地域出身的 NPC id（副本） */
export function npcsFromRegion(region: unknown): string[] {
  if (!isRegion(region)) return []
  return NPC_PROFILES.filter((p) => regionOfNpc(p.id) === region).map((p) => p.id)
}

/** 有 NPC 的地域 id */
export function regionIds(): string[] {
  return [...new Set(Object.values(HOME_REGION))].filter(isRegion)
}

/** 该地域的 NPC 数 */
export function regionCount(region: unknown): number {
  return npcsFromRegion(region).length
}

/** 一行可读，未知给空串 */
export function regionLine(region: unknown): string {
  if (!isRegion(region)) return ''
  const def = REGIONS.find((r) => r.id === region)
  const ids = npcsFromRegion(region)
  return `${def ? def.name : region}：${ids.length} 人`
}
