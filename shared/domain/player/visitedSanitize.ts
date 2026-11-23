import { HOME_STATION, isWaystationId, type WaystationId } from '../../waystation'

/**
 * 踏勘记录净化口径，存档两条入口共用。
 *
 * 认不出的 id 丢掉、去重、并且永远保底含中心村 —— 玩家一出生就站在那儿，
 * 存档里没有它（老存档或坏数据）不该导致「连家都传不回去」。
 * 领域入口 receive 的是 profileOf 的原样拷贝（离线待保存那份），不经过仓储，
 * 所以它自身也得守这条，不能只靠 Store.parseVisited。
 */
export function sanitizeVisited(raw: unknown): WaystationId[] {
  const out = new Set<WaystationId>([HOME_STATION])
  if (Array.isArray(raw)) {
    for (const id of raw) if (isWaystationId(id)) out.add(id)
  }
  return [...out]
}
