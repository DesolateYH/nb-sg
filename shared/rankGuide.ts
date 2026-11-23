/**
 * 排行榜徽标：按名次给一句可读的身份标签。
 * 纯函数；不进协议/存档。门槛 demo 自创。
 */

/**
 * 名次 → 徽标文案：1「榜首」、2~3「前三」、4~10「前十」，其余空。
 *
 * 名次是 1 起的整数（排行榜序号）；非整数 / <1 / NaN 返回空串，
 * 调用方据此决定要不要画那个徽标。
 */
export function rankBadge(rank: number): string {
  if (!Number.isInteger(rank) || rank < 1) return ''
  if (rank === 1) return '榜首'
  if (rank <= 3) return '前三'
  if (rank <= 10) return '前十'
  return ''
}
