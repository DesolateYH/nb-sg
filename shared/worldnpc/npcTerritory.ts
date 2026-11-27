/**
 * NPC 势力范围 —— 门派占据的地域，地域 id 从 REGIONS 守门。
 *
 * ⚠ 辖区划分 demo 自创。纯数据、不进协议存档。
 */
import { REGIONS } from '../world/regions'
import { SECTS } from '../npc/npcSect'

const VALID = new Set<string>(REGIONS.map((r) => r.id))

export const TERRITORIES: Record<string, string[]> = {
  '行商': ['bamboo', 'creek'],
  '铸剑一脉': ['scree'],
  '守陵人之后': ['ruins'],
}

const SECT_IDS = new Set<string>(SECTS.map((s) => s.id))
const isSect = (v: unknown): v is string => typeof v === 'string' && SECT_IDS.has(v)
const isRegion = (v: unknown): v is string => typeof v === 'string' && VALID.has(v)

/** 某派辖区（副本），未知给 null */
export function territoryOf(sect: unknown): string[] | null {
  if (!isSect(sect) || !TERRITORIES[sect]) return null
  return TERRITORIES[sect].filter(isRegion).slice()
}

/** 某派辖区（同 territoryOf，未知给空数组） */
export function regionsOfSect(sect: unknown): string[] {
  return territoryOf(sect) ?? []
}

/** 某地域属于哪一派，未被占据给空串 */
export function sectAt(region: unknown): string {
  if (!isRegion(region)) return ''
  for (const sect of Object.keys(TERRITORIES)) {
    if (regionsOfSect(sect).includes(region)) return sect
  }
  return ''
}

/** 全部被占据的地域 */
export function territoryRegions(): string[] {
  return [...new Set(Object.values(TERRITORIES).flat().filter(isRegion))]
}

/** 一行可读，未知给空串 */
export function territoryLine(sect: unknown): string {
  const regions = regionsOfSect(sect)
  return regions.length ? `${sect}辖区：${regions.join('、')}` : ''
}
