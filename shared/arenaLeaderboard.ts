/**
 * 竞技场排行榜 —— 纯排序与名次派生。
 *
 * 输入是一组已经算好的战绩条目，不进协议/存档；名次全由排序现算。
 * 稳定的全序（积分→胜场→id）让同一份数据在任何一端排出同样的榜。
 */

export interface LeaderboardEntry {
  id: string
  rating: number
  wins: number
}

/**
 * 按 积分降序 → 胜场降序 → id 升序 排一个新数组（不改入参）。
 * 非有限积分沉底（按 -Infinity 处理）；非有限胜场记 0。
 */
export function leaderboardSort(
  entries: readonly LeaderboardEntry[] | null | undefined,
): LeaderboardEntry[] {
  if (!Array.isArray(entries)) return []
  return entries.slice().sort((a, b) => {
    const ra = a && Number.isFinite(a.rating) ? a.rating : -Infinity
    const rb = b && Number.isFinite(b.rating) ? b.rating : -Infinity
    if (ra !== rb) return rb - ra
    const wa = a && Number.isFinite(a.wins) ? a.wins : 0
    const wb = b && Number.isFinite(b.wins) ? b.wins : 0
    if (wa !== wb) return wb - wa
    const ia = a && typeof a.id === 'string' ? a.id : ''
    const ib = b && typeof b.id === 'string' ? b.id : ''
    return ia < ib ? -1 : ia > ib ? 1 : 0
  })
}

export interface RankedEntry extends LeaderboardEntry {
  /** 1 起的名次 */
  rank: number
}

/** 排序后附上 1 起名次。全序保证无并列，名次连续 */
export function assignRanks(
  entries: readonly LeaderboardEntry[] | null | undefined,
): RankedEntry[] {
  return leaderboardSort(entries).map((entry, i) => ({ ...entry, rank: i + 1 }))
}

/** 前 n 名（n 向下取整）；n 非有限或 <=0 返回空数组 */
export function topN(
  entries: readonly LeaderboardEntry[] | null | undefined,
  n: number,
): LeaderboardEntry[] {
  if (!Number.isFinite(n) || n <= 0) return []
  return leaderboardSort(entries).slice(0, Math.floor(n))
}

/** 某 id 的 1 起名次；不存在返回 -1 */
export function rankOfId(
  entries: readonly LeaderboardEntry[] | null | undefined,
  id: string,
): number {
  if (typeof id !== 'string') return -1
  // 排序容忍 null/undefined 条目（当空 id 沉底），这里读 id 前必须同样守卫
  const idx = leaderboardSort(entries).findIndex((entry) => entry != null && entry.id === id)
  return idx < 0 ? -1 : idx + 1
}
