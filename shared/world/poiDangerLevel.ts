/**
 * 驿站周边等级带 —— 站在驿站里，一眼看出方圆 POI_RADIUS 内的怪大约多强。
 *
 * 为什么要做：驿站周边构成（poiComposition）只给只数，没有强弱。玩家刚传送过来时
 * 最关心的是「这里的怪打得动吗」。等级取自 MOBS 的静态 level，刷怪点取自 MOB_SPAWNS，
 * 半径沿用 POI_RADIUS。纯派生，不进协议、不进存档。
 *
 * ⚠ 文案「周边怪等级 min–max」是 demo 自创；等级本身来自 shared/mobs 的既有数值。
 */
import { WAYSTATIONS } from '../waystation'
import { MOB_SPAWNS, MOBS } from '../mobs'
import { POI_RADIUS } from './poiComposition'

export interface PoiDangerLevel {
  stationId: string
  /** 周边最低怪等级；周边没有怪为 null */
  min: number | null
  /** 周边最高怪等级；周边没有怪为 null */
  max: number | null
  text: string
}

/** 未知 / 非字符串 id 返回 null */
export function poiDangerLevel(id: unknown): PoiDangerLevel | null {
  if (typeof id !== 'string') return null
  const w = WAYSTATIONS.find((x) => x.id === id)
  if (!w) return null

  let min: number | null = null
  let max: number | null = null
  for (const s of MOB_SPAWNS) {
    if (Math.hypot(s.x - w.x, s.y - w.y) > POI_RADIUS) continue
    const lv = MOBS[s.type].level
    if (min === null || lv < min) min = lv
    if (max === null || lv > max) max = lv
  }
  const text = min === null || max === null ? '周边没有怪' : `周边怪等级 ${min}–${max}`
  return { stationId: w.id, min, max, text }
}
