/**
 * 连捐称号阶梯说明（纯派生，捐献页的「连捐能拿什么称号」帮助文字）。
 *
 * 从 TITLE_TIERS（高到低排）反向逐档生成「称号：连捐 N 天起」，从低到高排。
 * 不进协议、不进存档。
 */
import { TITLE_TIERS } from './guildDonationStreak'

export function streakLadderLines(): string[] {
  return [...TITLE_TIERS].reverse().map((t) => `${t.title}：连捐 ${t.min} 天起`)
}
