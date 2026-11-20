import { GATHER_NODES } from '../../shared/gather'
import { MOB_SPAWNS } from '../../shared/mobs'
import { ringAt, type Terrain } from '../../shared/map'

/**
 * 四带上各有几个地图标记。**纯函数**，每带的采集点数与守关精英数，
 * 供全屏地图的「分层 / 图例计数」用 —— 玩家一眼看到「这一带还有几处没采」。
 *
 * 判带一律用 ringAt 现算（和 bandHint / bandMarks 同一处判据），不另抄一份
 * 坐标 —— 改了地图参数，计数和图上位置一起动。
 *
 * demo：统计口径自创（官方没有这类汇总）。
 */
const BANDS: Terrain[] = ['bamboo', 'creek', 'ruins', 'scree']

export function bandPinCounts(): Record<Terrain, { nodes: number; elites: number }> {
  const out = {} as Record<Terrain, { nodes: number; elites: number }>
  for (const b of BANDS) out[b] = { nodes: 0, elites: 0 }
  for (const n of GATHER_NODES) {
    const b = ringAt(n.x, n.y)
    if (Object.prototype.hasOwnProperty.call(out, b)) out[b].nodes++
  }
  for (const s of MOB_SPAWNS) {
    if (!s.elite) continue
    const b = ringAt(s.x, s.y)
    if (Object.prototype.hasOwnProperty.call(out, b)) out[b].elites++
  }
  return out
}
