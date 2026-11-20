/**
 * 分区叙事 —— 给四带补上「地名 + 风物文案」，供世界地图 / 跨带播报用。
 *
 * ⚠ 地名与文案全是 demo 自创（官方只给了总名「巴郡东郊」，没有分区地名）。
 * 都走查表守卫：未知 id / 原型链键返回空串，不让坏输入抛错或泄漏 Object.prototype。
 */
import { regionAt, regionLevelRange, type RegionId } from './regions'

const PLACE_NAMES: Record<RegionId, string> = {
  bamboo: '幽篁里',
  creek: '潏水湾',
  ruins: '旧垣墟',
  scree: '崩石原',
}

const FLAVORS: Record<RegionId, string> = {
  bamboo: '幽篁里：村外的竹海，风过成浪，青蛇盘枝。',
  creek: '潏水湾：溪水蜿蜒，芦苇没膝，水声盖住脚步。',
  ruins: '旧垣墟：断墙汉阙埋在荒草里，残玉随处可拾。',
  scree: '崩石原：谷壁脚下的碎石海，赤铁矿与守关精英盘踞。',
}

export function placeNameOf(id: string): string {
  if (typeof id !== 'string') return ''
  if (!Object.prototype.hasOwnProperty.call(PLACE_NAMES, id)) return ''
  return PLACE_NAMES[id as RegionId]
}

export function regionFlavor(id: string): string {
  if (typeof id !== 'string') return ''
  if (!Object.prototype.hasOwnProperty.call(FLAVORS, id)) return ''
  return FLAVORS[id as RegionId]
}

/**
 * 跨带横幅文案：给出坐标所在带的地名 + 推荐等级带，供跨带播报用。
 * 带由 regionAt 现算、等级由 regionLevelRange 现算，都是纯派生；
 * 非有限 / 图外坐标返回空串。
 */
export function zoneBanner(x: number, y: number): string {
  const r = regionAt(x, y)
  if (!r) return ''
  const lv = regionLevelRange(r.id)
  return lv ? `${placeNameOf(r.id)} · ${lv.text}` : placeNameOf(r.id)
}
