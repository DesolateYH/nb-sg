/**
 * NPC 季节路线 —— 每人在四季各走一条驿站路线，站点从 WAYSTATIONS 守门。
 *
 * ⚠ 路线分配 demo 自创。纯数据、不进协议存档。
 */
import { WAYSTATIONS } from '../waystation'
import { NPC_PROFILES } from '../npc/npcIdentity'
import { SEASONS } from '../behavior/seasonMigration'

export const SEASON_ROUTES: Record<string, Record<string, string[]>> = {
  huolang: {
    spring: ['cun', 'xigu1'], summer: ['cun', 'xigu2'],
    autumn: ['cun', 'xigu3'], winter: ['cun', 'xigu4'],
  },
  tiejiang: {
    spring: ['cun', 'guji1'], summer: ['cun', 'guji2'],
    autumn: ['cun', 'guji3'], winter: ['cun', 'guji4'],
  },
  xuanshangpai: {
    spring: ['cun', 'xigu1', 'guji3'], summer: ['cun', 'xigu2', 'guji3'],
    autumn: ['cun', 'xigu3', 'guji3'], winter: ['cun', 'xigu4', 'guji3'],
  },
}

const VALID = new Set<string>(WAYSTATIONS.map((w) => w.id))
const SEASON_IDS = new Set<string>(SEASONS.map((s) => s.id))
const KNOWN = new Set<string>(NPC_PROFILES.map((p) => p.id))
const isNpc = (v: unknown): v is string => typeof v === 'string' && KNOWN.has(v)
const isSeason = (v: unknown): v is string => typeof v === 'string' && SEASON_IDS.has(v)

/** 某季路线（副本），双向守门 */
export function routeForSeason(id: unknown, season: unknown): string[] {
  if (!isNpc(id) || !isSeason(season) || !SEASON_ROUTES[id] || !SEASON_ROUTES[id][season]) return []
  return SEASON_ROUTES[id][season].filter((s) => VALID.has(s)).slice()
}

/** 路线站点数 */
export function stopsCount(id: unknown, season: unknown): number {
  return routeForSeason(id, season).length
}

/** 该 NPC 有路线的季节 id */
export function seasonRouteIds(id: unknown): string[] {
  if (!isNpc(id) || !SEASON_ROUTES[id]) return []
  return SEASON_IDSvals().filter((s) => !!SEASON_ROUTES[id][s])
}

const SEASON_IDSvals = (): string[] => SEASONS.map((s) => s.id)

/** 一行可读，未知给空串 */
export function seasonRouteLine(id: unknown, season: unknown): string {
  const stops = routeForSeason(id, season)
  if (!stops.length) return ''
  return `${id}${season}：${stops.join('→')}`
}
