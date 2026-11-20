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
import { placeNameOf } from './lore'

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

/**
 * 带色板：给世界地图 / 图例用的填充色与图例文字。
 * ⚠ 颜色是 demo 自创（与地面色系一致即可，不是官方数据）。
 * 未知 id / 原型键 / 非字符串回退到默认灰，不抛错。
 */
const PALETTE: Record<RegionId, { fill: number; legend: string }> = {
  bamboo: { fill: 0x4a7c3f, legend: '竹林 · 起步之地' },
  creek: { fill: 0x3f7c86, legend: '溪谷 · 浅滩芦苇' },
  ruins: { fill: 0x8a7a52, legend: '古迹 · 断墙残碑' },
  scree: { fill: 0x6b6258, legend: '乱石岗 · 崩石矿脉' },
}

export function regionPalette(id: string): { fill: number; legend: string } {
  if (typeof id !== 'string') return { fill: 0x888888, legend: '' }
  if (!Object.prototype.hasOwnProperty.call(PALETTE, id)) {
    return { fill: 0x888888, legend: '' }
  }
  return { ...PALETTE[id as RegionId] }
}

/** 图例行：带 id + 色板 + 地名 + 等级文案，供世界地图图例区逐行画 */
export function atlasLegendRows(): Array<{
  band: RegionId
  fill: number
  name: string
  levelText: string
}> {
  return REGIONS.map((r) => ({
    band: r.id,
    fill: regionPalette(r.id).fill,
    name: placeNameOf(r.id),
    levelText: regionLevelRange(r.id)?.text ?? '',
  }))
}
