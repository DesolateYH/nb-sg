import { clamp01, easeOutCubic } from './motion'

/**
 * 背包 / 技能栏翻页的**纯数据**：分页、区间、方向、环绕与入场位移。
 *
 * 为什么要：翻页动效的方向不能靠「索引差的正负」裸算 —— 从末页绕回首页时索引差是负的，
 * 视觉上却是「往后翻」。这里把环绕单独标出来并按视觉意图给方向；越界页码退化为不动，
 * 不让坏读数触发一次假翻页。所有时长/位移都是 demo 自创，官方资料站没有这类参数。
 */

/** demo 自创：翻页入场时长（毫秒） */
export const PAGE_SLIDE_MS = 160
/** demo 自创：翻页入场起始横向位移（像素） */
export const PAGE_SLIDE_PX = 18

/** 总条数按每页条数分页；坏输入给 0 页。 */
export function pageCount(total: number, perPage: number): number {
  if (!Number.isFinite(total) || !Number.isFinite(perPage) || total <= 0 || perPage <= 0) return 0
  return Math.ceil(total / perPage)
}

/** 某个条目属于第几页（0 起）；坏输入给 0。 */
export function pageOf(index: number, perPage: number): number {
  if (!Number.isFinite(index) || !Number.isFinite(perPage) || index < 0 || perPage <= 0) return 0
  return Math.floor(index / perPage)
}

/** 某页的 [start,end) 区间；末页与越界页都夹回总数，坏输入给空区间。 */
export function pageRange(page: number, perPage: number, total: number): { start: number; end: number } {
  if (!Number.isFinite(page) || !Number.isFinite(perPage) || !Number.isFinite(total)) {
    return { start: 0, end: 0 }
  }
  if (page < 0 || perPage <= 0 || total <= 0) return { start: 0, end: 0 }
  const start = Math.min(page * perPage, total)
  return { start, end: Math.min(start + perPage, total) }
}

/**
 * 翻页方向与是否环绕。环绕时索引差的正负与视觉方向相反，按视觉意图给 direction：
 * 末页→首页算「往后翻」(+1)，首页→末页算「往前翻」(−1)。
 * 页数不足、页码越界、同页都退化为 direction 0 / wrapped false。
 */
export function pageTurn(
  from: number,
  to: number,
  count: number,
): { direction: -1 | 0 | 1; wrapped: boolean } {
  if (!Number.isFinite(count) || count < 2 || !Number.isFinite(from) || !Number.isFinite(to)
    || from < 0 || from >= count || to < 0 || to >= count || from === to) {
    return { direction: 0, wrapped: false }
  }
  const diff = to - from
  const wrapped = Math.abs(diff) > 1
  const direction = wrapped ? (diff > 0 ? -1 : 1) : (diff > 0 ? 1 : -1)
  return { direction, wrapped }
}

/** 入场横向位移：progress=0 时在 ±distance，progress=1 收敛到 0。 */
export function pageSlideX(
  direction: -1 | 0 | 1,
  progress: number,
  distancePx = PAGE_SLIDE_PX,
): number {
  if (!Number.isFinite(distancePx)) return 0
  const x = direction * distancePx * (1 - easeOutCubic(clamp01(progress)))
  return x === 0 ? 0 : x
}
