/**
 * 世界事件读数：下一次事件还有几秒。复用 worldEventCountdown。
 */
import { worldEventCountdown } from '../worldEventCountdown'

export function eventAdvice(tick: unknown): { remain: number; text: string } {
  const remain = worldEventCountdown(tick as number)
  return { remain, text: `下次事件约 ${remain} 秒后` }
}
