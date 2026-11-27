/**
 * 当前编年史条目文本，复用 chronicleTimeline；坏 tick 给空串。
 */
import { timelineText } from '../world/chronicleTimeline'

export function chronicleAdvice(tick: unknown): string {
  if (typeof tick !== 'number' || !Number.isFinite(tick) || tick < 0) return ''
  return timelineText(tick)
}
