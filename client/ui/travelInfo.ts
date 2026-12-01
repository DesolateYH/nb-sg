import { creekStationProgress, CREEK_STATIONS_ACHIEVEMENT } from '../../shared/creekStationsAchv'
import { ringAt } from '../../shared/map'
import { zonePrepHint } from '../../shared/zonePrepHint'
import type { Waystation } from '../../shared/waystation'
import { visitedCount } from './worldMap'
import { nextWaystationFoot } from './targetSpots'

/**
 * 驿站页开头那行进度摘要。**纯函数，从 visited 现算，不另存一份状态。**
 *
 * 全屏地图标题已经报过「9 座里去过几座」，但驿站页本身是一张九行的待办
 * 清单 —— 玩家站在这一页，最想问的恰恰是「我走遍了几座」，而之前只能
 * 逐行数「还没到过」。把这件事压缩成一句话放在页首，和背包占用摘要、
 * 招式解锁摘要同一条规矩。
 *
 * 计数复用 worldMap.visitedCount：它的判据是「驿站表里每一座的 id 有没有
 * 出现在 visited 里」，所以重复 id、未知 id（包括 `toString` 这类原型键）
 * 都不会把一个驿站算成两座，也不会凭空多算。
 */
export interface TravelSummary {
  got: number
  all: number
  text: string
}

/**
 * 驿站页「下一步去哪座」。复用全屏地图那句 nextWaystationFoot（按玩家当前
 * 位置算离得最近的未踏勘驿站），没得可去时给一句收尾，不占空行。坏快照
 * 里 visited 可能不是数组，先夹一下再去查。
 */
export function travelNextHint(
  visited: readonly string[] | null | undefined, x: number, y: number,
): string {
  const seen = Array.isArray(visited) ? visited : []
  const hint = nextWaystationFoot(x, y, seen)
  return hint === '' ? '九座驿站都踏勘过了' : hint
}

export function travelSummary(visited: readonly string[] | null | undefined): TravelSummary {
  const { got, all } = visitedCount(visited as readonly string[])
  const text = got >= all
    ? `已踏勘 ${got} / ${all} 座驿站 —— 巴郡东郊的驿站都走遍了`
    : `已踏勘 ${got} / ${all} 座驿站`
  return { got, all, text }
}

/**
 * 脚下驿站所在带的那句「该带什么」。地形按 ringAt 现算（与地面色块同一把尺），
 * 文案来自 shared/zonePrepHint；没有目的地或坏坐标时不画。
 */
export function travelZonePrepLine(station: Waystation | null | undefined): string {
  if (!station || !Number.isFinite(station.x) || !Number.isFinite(station.y)) return ''
  const hint = zonePrepHint(ringAt(station.x, station.y))
  return hint === '' ? '' : `行前：${hint}`
}

/**
 * 驿站页的支线目标「溪谷四驿」。进度从 visited 现算，判据与 shared 那份相同；
 * 未知 id / 原型链键不算踏勘（Set 里出现也过不了 CREEK_STATION_IDS 的过滤）。
 */
export function creekStationLine(visited: readonly string[] | null | undefined): string {
  const { got, need } = creekStationProgress(visited ?? [])
  return `${CREEK_STATIONS_ACHIEVEMENT.name} ${got}/${need}`
}
