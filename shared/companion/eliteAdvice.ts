/**
 * 稀有精英倒计时读数：复用 rareEliteCountdown。
 */
import { rareEliteCountdown } from '../rareEliteCountdown'

export function eliteAdvice(tick: unknown): { remain: number; text: string } {
  const remain = rareEliteCountdown(tick as number)
  return { remain, text: `稀有精英约 ${remain} 秒后刷新` }
}
