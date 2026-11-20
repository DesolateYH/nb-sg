import { MAP_H, MAP_W } from '../../shared/constants'
import type { Terrain } from '../../shared/map'
import type { Rect } from './hudLayout'
import { bandMarks } from './worldMap'

/**
 * 小地图上的四带字标：**纯数据**，只算四个字标画在哪，不碰 Phaser。
 *
 * 为什么要它：小地图（168px 的常驻图）用四种底色分了四带，可脚下的提示
 * 只在跨带那一瞬闪 2.4 秒；玩家盯着小地图时读不出「这块绿是哪一带」。
 * 全屏地图早就有 bandMarks 的四带字标 —— 这里复用同一批世界锚点，只是
 * 投影到小地图方框里，不另抄一份坐标（改了地图参数两边一起动）。
 *
 * demo 自创：单字简称是为了在 168px 的方框里放得下，官方没有这套缩写。
 */
export const MINI_ZONE_SHORT: Record<Terrain, string> = {
  bamboo: '竹', creek: '溪', ruins: '古', scree: '石',
}

export interface MiniZoneTag {
  x: number
  y: number
  text: string
  band: Terrain
}

/**
 * 四个字标的位置。世界锚点取 bandMarks，按方框尺寸正投影（小地图不压
 * Y_SCALE，两轴同一个比例，和 worldToMini 同一条规矩），再夹进方框。
 * 坏方框（非有限 / 零尺寸）返回空数组，不把 NaN 喂给 Graphics。
 */
export function minimapZoneLabels(rect: Rect): MiniZoneTag[] {
  if (!rect
    || !Number.isFinite(rect.x) || !Number.isFinite(rect.y)
    || !Number.isFinite(rect.w) || rect.w <= 0
    || !Number.isFinite(rect.h) || rect.h <= 0) return []
  const clamp = (v: number, lo: number, hi: number): number =>
    Math.min(hi, Math.max(lo, v))
  const tags = bandMarks().map((b) => {
    const x = rect.x + (b.x / MAP_W) * rect.w
    const y = rect.y + (b.y / MAP_H) * rect.h
    return {
      x: clamp(x, rect.x, rect.x + rect.w),
      y: clamp(y, rect.y, rect.y + rect.h),
      text: MINI_ZONE_SHORT[b.band],
      band: b.band,
    }
  })
  // 有限字段也可能在投影 / 相加时溢出成 Infinity（x=w=MAX_VALUE）。
  // 出现非有限坐标就整批丢掉，不把 NaN/Infinity 喂给 Graphics。
  if (tags.some((t) => !Number.isFinite(t.x) || !Number.isFinite(t.y))) return []
  return tags
}
