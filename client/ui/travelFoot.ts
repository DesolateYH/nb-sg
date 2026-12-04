import { WAYSTATIONS, distFromVillage, waystationOf, type Waystation } from '../../shared/waystation'
import { poiComposition } from '../../shared/world/poiComposition'
import { poiLandmarkHint } from '../../shared/world/poiLandmarkHint'
import { regionStationRoute } from '../../shared/world/regionStationRoute'
import { regionDailyGoal } from '../../shared/world/regionDailyGoal'
import { regionAt } from '../../shared/world/regions'

/**
 * 驿站页的几行「周边」文案。纯数据拼装，Menu.renderTravel 只负责把每行包进 DOM。
 *
 * 分开放的理由：Menu 是 DOM 类，node 环境测不了；这里的组装（哪几行、顺序、
 * 坏 id 怎么退化）才是最容易写错的部分，单独成函数就能直接断言。
 */

let BY_VILLAGE_DISTANCE: readonly Waystation[] | null = null

/**
 * 驿站按离中心村的距离升序（驿站页的清单顺序）。驿站表与距离都是静态的，排一次缓存；
 * 驿站页每次重绘都要用，不必每次重排。返回冻结数组，调用方只读。
 */
export function stationsByVillageDistance(): readonly Waystation[] {
  if (!BY_VILLAGE_DISTANCE) {
    BY_VILLAGE_DISTANCE = Object.freeze(
      [...WAYSTATIONS].sort((a, b) => distFromVillage(a) - distFromVillage(b)),
    )
  }
  return BY_VILLAGE_DISTANCE
}

/**
 * 脚下驿站的两行周边：先说最近地标在哪个方位，再说周边怪与采集。
 * 未知 / 非字符串 id 返回空数组，页面上就不多出那两行。
 */
export function stationFootLines(waystationId: unknown): string[] {
  const out: string[] = []
  const hint = poiLandmarkHint(waystationId)
  if (hint) out.push(hint.line)
  const comp = poiComposition(waystationId)
  if (comp) out.push(comp.summary)
  return out
}

/**
 * 自己所在分区的驿站串联一行：按站名写出顺路的顺序与总长。
 * 所在带驿站不足两座（含乱石岗这类没有驿站的带）、坐标非有限或在地图外，返回空串。
 */
export function regionRouteLine(x: number, y: number): string {
  const r = regionAt(x, y)
  if (!r) return ''
  const route = regionStationRoute(r.id)
  if (!route || route.order.length < 2) return ''
  const names = route.order.map((id) => waystationOf(id)?.name ?? id)
  return `本带驿站串联：${names.join(' → ')}，共约 ${route.total} px`
}

/** 毫秒时间戳折成本地日历日的序号（换日按本地午夜）。非有限值退化为 0 */
export function localDayOf(ms: number): number {
  if (!Number.isFinite(ms)) return 0
  const d = new Date(ms)
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
}

/**
 * 自己所在分区的「今日目标」一行：带名 + 按本地日期轮到的那条目标。
 * 分区不存在或坐标无效时返回空串。
 */
export function regionTodayLine(x: number, y: number, visited: unknown, now: number): string {
  const r = regionAt(x, y)
  if (!r) return ''
  const goal = regionDailyGoal(r.id, visited, localDayOf(now))
  return goal ? `今日目标（${r.name}）：${goal}` : ''
}
