import { poiComposition } from '../../shared/world/poiComposition'
import { poiLandmarkHint } from '../../shared/world/poiLandmarkHint'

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
