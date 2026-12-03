/**
 * 连捐下一档提示（纯派生，捐献页的一行提示）。
 *
 * 当前连捐天数已到某档时，指向下一档还差几天；已到最高档则只写已得的称号。
 * 非法天数给空串。复用 guildDonationStreak 的称号分档，不另立门槛。
 * 不进协议、不进存档。
 */
import { streakTitle, TITLE_TIERS } from './guildDonationStreak'

export function streakHint(streak: number): string {
  if (!Number.isFinite(streak) || streak < 0) return ''
  // TITLE_TIERS 是从高到低排的，反过来取「门槛高于当前」的最低一档
  const next = [...TITLE_TIERS].reverse().find((t) => t.min > streak)
  if (!next) return `已得「${streakTitle(streak)}」`
  return `再连捐 ${next.min - streak} 天可得「${next.title}」`
}
