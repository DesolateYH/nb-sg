import { MOB_SPAWNS } from './mobs'
import { ringAt, type Terrain } from './map'
import type { MobType } from './types'

/**
 * 分区怪种 —— 每一带有哪些常驻怪种（去重）。
 *
 * 刷新点已按 ringAt 分带，怪种挂在刷新点上。这里把「某带有哪些怪」做成纯
 * 派生，供图鉴/悬赏提示复用 —— 改了刷新点坐标或怪种自动跟着变，不另抄表。
 * 守关精英不算常驻（四带都有），只用非精英刷新点。
 */
export function zoneMobMix(t: Terrain): MobType[] {
  if (typeof t !== 'string') return []
  const types = new Set<MobType>()
  for (const s of MOB_SPAWNS) {
    if (!s.elite && ringAt(s.x, s.y) === t) types.add(s.type)
  }
  return [...types]
}
