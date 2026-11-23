/**
 * 阵营传说 —— 四带各归属一个当地的势力，附格言与来历。
 *
 * 为什么要做：地带现在只有地貌与等级，没有「谁住在这里、信什么」。阵营层给每带一个
 * 可归属的势力——竹海的隐者、溪谷的筏帮、古迹的守陵人、乱石岗的矿徒——让四带不只是
 * 四种地形，而是四种活法。纯数据，归属从 REGIONS 现算，不进协议、不进存档。
 *
 * ⚠ 四个阵营的名称、格言与来历是 demo 自创（官方无此阵营划分）。
 */
import { REGIONS, type RegionId } from './regions'

export interface Faction {
  id: string
  name: string
  motto: string
  origin: string
  regions: readonly RegionId[]
}

export const FACTIONS: readonly Faction[] = [
  {
    id: 'bamboo-hermits', name: '竹隐', motto: '竹有节，人不可无节。',
    origin: '避乱入谷的隐者后代，住在幽篁里，种竹为业，不问谷外的事。',
    regions: ['bamboo'],
  },
  {
    id: 'creek-rafters', name: '水义', motto: '水自己找路，人跟着走。',
    origin: '潏水湾的筏帮，靠水吃水，谁在滩上遇险都搭把手。',
    regions: ['creek'],
  },
  {
    id: 'ruin-keepers', name: '守陵', motto: '城没了，守城的话还在。',
    origin: '旧垣墟的守陵人，世代守着废城的断碑，说碑下埋着旧道。',
    regions: ['ruins'],
  },
  {
    id: 'scree-miners', name: '矿徒', motto: '石头会说话，只是说得慢。',
    origin: '崩石原的赤铁矿徒，跟着矿脉走，硬扎得很，也最认死理。',
    regions: ['scree'],
  },
] as const

const BY_ID = new Map<string, Faction>(FACTIONS.map((f) => [f.id, f]))
const BAND_TO_FACTION = new Map<RegionId, Faction>(
  FACTIONS.flatMap((f) => f.regions.map((r) => [r, f] as const)),
)

export function factionOf(regionId: unknown): Faction | null {
  if (typeof regionId !== 'string') return null
  return BAND_TO_FACTION.get(regionId as RegionId) ?? null
}

export function factionMotto(id: unknown): string {
  if (typeof id !== 'string') return ''
  return BY_ID.get(id)?.motto ?? ''
}

export function allFactions(): Faction[] {
  return FACTIONS.map((f) => ({ ...f }))
}
