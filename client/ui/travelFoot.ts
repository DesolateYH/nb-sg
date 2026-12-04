import { waystationOf } from '../../shared/waystation'
import { poiComposition } from '../../shared/world/poiComposition'
import { poiLandmarkHint } from '../../shared/world/poiLandmarkHint'
import { regionStationRoute } from '../../shared/world/regionStationRoute'
import { regionAt } from '../../shared/world/regions'

/**
 * 驿站页的几行「周边」文案。纯数据拼装，Menu.renderTravel 只负责把每行包进 DOM。
 *
 * 分开放的理由：Menu 是 DOM 类，node 环境测不了；这里的组装（哪几行、顺序、
 * 坏 id 怎么退化）才是最容易写错的部分，单独成函数就能直接断言。
 */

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
