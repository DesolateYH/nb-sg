import type { Terrain } from './map'
import { zoneLevelBand } from './zoneEcology'

/**
 * 四带的危险评级。
 *
 * 推荐等级（shared/zoneEcology）回答了「这一带该几级来」，但玩家在地图上
 * 扫一眼时要的不是一个数，而是一档「有多凶」的读数。这里把推荐等级带折成
 * 四档星级：内带一星、外带四星，直接挂在各带下面那行提示上。
 *
 * ⚠ 星级是 demo 自创：官方没有「危险度」这套数值，这里只是把已经成立的
 * 「越往外怪越强」画成一个能一眼扫完的量尺。
 */

/** 把一个推荐等级带折成 1~4 星。等级带越高星越多；没有等级带（未知地带）给 0 */
export function zoneDangerStars(t: Terrain): number {
  const band = zoneLevelBand(t)
  if (band.min === 0) return 0
  const order: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']
  // 用推荐等级落在哪一带的区间来定档 —— 与 zoneLevelBand 同源，不另抄表
  const idx = order.findIndex((x) => zoneLevelBand(x).min === band.min)
  return idx < 0 ? 0 : idx + 1
}

/** 危险星串：「★」实心 + 「☆」补到四格。未知地带返回空串 */
export function zoneDangerText(t: Terrain): string {
  const stars = zoneDangerStars(t)
  if (stars === 0) return ''
  return '★'.repeat(stars) + '☆'.repeat(4 - stars)
}
