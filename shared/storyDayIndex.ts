/**
 * 天序号：把一个时间戳折算成「第几天」，供每日问候与今日建议等按天轮换的派生函数使用。
 * 纯函数，不读时钟；时间与时区偏移都由调用方传入。不进协议/存档。
 *
 * 调用方（计划）：客户端在渲染任务栏与问候时，以本地时间戳与本地时区偏移算出 day，
 * 再传给 dailyGreetingOf / storyTodayPick。同一天内 day 不变，跨过本地零点才加一。
 */

const MS_PER_DAY = 86_400_000
const MS_PER_MINUTE = 60_000

/**
 * 天序号 = floor((时间 + 偏移) / 一天)。tzOffsetMinutes 为东正西负（东八区为 480）。
 * 非有限的时间按 0；非有限的偏移按 0 分钟。纪元之前为负数，同样向下取整。
 */
export function storyDayIndex(epochMs: number, tzOffsetMinutes: number): number {
  const t = Number.isFinite(epochMs) ? epochMs : 0
  const off = Number.isFinite(tzOffsetMinutes) ? tzOffsetMinutes : 0
  return Math.floor((t + off * MS_PER_MINUTE) / MS_PER_DAY)
}
