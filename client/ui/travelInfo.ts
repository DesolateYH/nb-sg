import { visitedCount } from './worldMap'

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

export function travelSummary(visited: readonly string[] | null | undefined): TravelSummary {
  const { got, all } = visitedCount(visited as readonly string[])
  const text = got >= all
    ? `已踏勘 ${got} / ${all} 座驿站 —— 巴郡东郊的驿站都走遍了`
    : `已踏勘 ${got} / ${all} 座驿站`
  return { got, all, text }
}
