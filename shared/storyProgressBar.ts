/**
 * 主线目标的文字进度条，给只能显示文本的地方用（聊天栏、任务行小字）。纯函数；不进协议/存档。
 *
 * 调用方（计划）：任务行的「■■□□□」，与 storyQuestProgress 的 got/need 配套使用。
 * 填格向下取整：没到下一格就不点亮，避免进度看起来比实际快。格数默认 5（demo 自创）。
 */

const DEFAULT_WIDTH = 5

export function storyProgressBar(got: number, need: number, width: number = DEFAULT_WIDTH): string {
  const w = Number.isInteger(width) && width > 0 ? width : DEFAULT_WIDTH
  if (!Number.isFinite(need) || need <= 0) return '□'.repeat(w)
  const g = Number.isFinite(got) ? Math.min(Math.max(got, 0), need) : 0
  const filled = Math.floor((g * w) / need)
  return '■'.repeat(filled) + '□'.repeat(w - filled)
}
