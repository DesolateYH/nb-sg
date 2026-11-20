import { MOB_SPAWNS } from '../../shared/mobs'
import { rareEliteName } from '../../shared/rareElite'

/**
 * 稀有精英在世界地图上的标记。
 *
 * 全屏地图标了六只守关精英（mapMarks），但没说哪只「本周稀有」。这里给
 * 六只精英刷新点各出一个标记，label 用稀有精英名号（shared/rareElite）——
 * 坐标仍取自 MOB_SPAWNS，和地图那批点同源，不另摆一份。
 *
 * 独立模块：mapMarks 有精确断言与 HUD mock 依赖，不直接改它；想叠加稀有
 * 标记的地方取这批 mark 即可。
 */
export interface RareEliteMark { x: number; y: number; label: string; spawnId: string }

export function rareEliteMarks(): RareEliteMark[] {
  return MOB_SPAWNS.filter((s) => s.elite).map((s) => ({
    x: s.x, y: s.y, spawnId: s.id, label: rareEliteName(s.id),
  }))
}

export function rareEliteMarkCount(): number {
  return MOB_SPAWNS.filter((s) => s.elite).length
}
