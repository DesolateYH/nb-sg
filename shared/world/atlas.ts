/**
 * 世界图志 —— 把分区 / 城镇 / 地标三张表汇总成一份世界地图用的索引。
 *
 * 参照 MMO 的「世界地图 / 图鉴」：一页里同时看到有哪些区域、各带有哪些城镇与地标。
 * 整份由既有纯数据表现算，不另存状态、不进协议、不进存档。展示字段（等级文案、
 * 地名）都从各自模块取，避免在图志里再抄一份常量。
 */
import { REGIONS, regionLevelRange, type RegionId } from './regions'
import { TOWNS, type Town } from './towns'
import { LANDMARKS, landmarkPos, type Landmark } from './landmarks'

export interface AtlasRegion {
  id: RegionId
  name: string
  levelText: string
}

export interface AtlasLandmark {
  id: string
  name: string
  band: RegionId
  x: number
  y: number
}

export interface Atlas {
  regions: AtlasRegion[]
  towns: Town[]
  landmarks: AtlasLandmark[]
}

export function worldAtlas(): Atlas {
  return {
    regions: REGIONS.map((r) => ({
      id: r.id,
      name: r.name,
      levelText: regionLevelRange(r.id)?.text ?? '',
    })),
    towns: TOWNS.map((t) => ({ ...t })),
    landmarks: LANDMARKS.map((l) => {
      const p = landmarkPos(l)
      return { id: l.id, name: l.name, band: l.band, x: p.x, y: p.y }
    }),
  }
}
