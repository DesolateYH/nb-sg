import { nearestUnvisitedWaystation } from './waystation'
import { bearingFromVillage } from './domain/targetSpots'

/**
 * 探索罗盘 —— 「下一步往哪走」的一句提示。
 *
 * 驿站页有「下一座往哪走」（nearestUnvisitedWaystation），targetSpots 有方位
 * （bearingFromVillage），但玩家想在一句里读到「中心村西北方向，溪谷西北驿」。
 * 这里把两者拼成一句，纯函数从坐标/visited 现算，不进协议也不进存档。
 *
 * ⚠ 措辞 demo 自创（官方没有驿站罗盘）。
 */
export function explorationCompass(px: number, py: number, visited: readonly string[]): string {
  const near = nearestUnvisitedWaystation(px, py, visited)
  if (near === null) return '九驿已走遍 · 往边上找守关精英'
  const bearing = bearingFromVillage(near.x, near.y)
  const dir = bearing.dir === '' ? '未知方向' : bearing.dir
  return `下一驿：${near.name} · 中心村${dir} ${bearing.dist}`
}
