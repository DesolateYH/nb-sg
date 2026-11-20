/**
 * 副本每日次数。
 *
 * 副本的奖励（shared/dungeonReward）足够丰厚，不设闸的话同一张刷一晚上就
 * 把悬赏 / 采集的产出全盖过去了。每日次数补的就是这条闸：一天三趟，跨日
 * 自动回满。
 *
 * 这里**不读系统时钟** —— dayKey 由调用方注入（服务端用 UTC 日期串，
 * UI 预览也传同一个）。理由与天气 / 属性从 tick 现算一样：两端同键同值，
 * 纯函数可测，且测试里能任意跨日而不用改系统时间。状态不进协议、不进存档
 * （真要跨重连保留每日次数得存档 schema，见 DEFERRED.md）。
 *
 * ⚠ 次数是 demo 自创。官方数值只认 qq-sanguo-official-data.md，没有副本
 * 每日次数的考据。
 */
export const DUNGEON_DAILY_LIMIT = 3

export interface DungeonDailyState {
  /** 调用方给的日期键，例 "2026-11-20" */
  dayKey: string
  /** 这天已进的趟数 */
  runs: number
}

/** 坏状态 / 跨日都归一成「今天 0 趟」；坏 runs 不污染新的一天 */
function normalized(state: DungeonDailyState | null, dayKey: string): DungeonDailyState {
  if (!state || typeof state !== 'object' || state.dayKey !== dayKey) {
    return { dayKey, runs: 0 }
  }
  if (!Number.isFinite(state.runs) || state.runs <= 0) return { dayKey, runs: 0 }
  // 小数截到整数，超过上限的脏存档夹回上限 —— 不让「4 趟」算出负剩余
  return { dayKey, runs: Math.min(DUNGEON_DAILY_LIMIT, Math.floor(state.runs)) }
}

export function canEnterDaily(state: DungeonDailyState | null, dayKey: string): boolean {
  return normalized(state, dayKey).runs < DUNGEON_DAILY_LIMIT
}

/** 今天还能进几趟 */
export function dailyRemaining(state: DungeonDailyState | null, dayKey: string): number {
  return DUNGEON_DAILY_LIMIT - normalized(state, dayKey).runs
}

/**
 * 进一趟。跨日 / 坏状态从这里开始记 1；已满则原样返回同一个对象
 * （调用方能靠 === 判断「没扣成」，不必再比字段）。
 */
export function consumeDailyEntry(
  state: DungeonDailyState | null,
  dayKey: string,
): DungeonDailyState {
  if (!canEnterDaily(state, dayKey)) return state as DungeonDailyState
  return { dayKey, runs: normalized(state, dayKey).runs + 1 }
}

/** 次数提示。坏状态按满次数显示，不画「-1 次」 */
export function dailyText(state: DungeonDailyState | null, dayKey: string): string {
  return `今日副本剩余 ${dailyRemaining(state, dayKey)} 次`
}
