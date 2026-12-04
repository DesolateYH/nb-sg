/**
 * 货郎商店页「攒钱目标」一行（纯数据，不进协议 / 存档）。
 *
 * 进账按「每小时打多少只竹叶青」估算。⚠ 每小时击杀数是 demo 假设，官方无此数据，
 * 文案里写明「估算」，不假装是玩家的真实进账。
 */
import { hourlyIncomeFromMobs, nextSavingsTarget, savingsTargetText } from '../../shared/savingsGoal'

/** ⚠ demo 假设：每小时打的竹叶青只数 */
export const SAVINGS_KILLS_PER_HOUR = 60

/** 手上五铢不合法、已经够买货郎的全部货、或估算不出时返回空串（调用方据此不画这一行） */
export function shopSavingsLine(wuzhu: number): string {
  if (!Number.isSafeInteger(wuzhu) || wuzhu < 0) return ''
  const perHour = hourlyIncomeFromMobs('zhuyeqing', SAVINGS_KILLS_PER_HOUR)
  if (perHour === null) return ''
  const text = savingsTargetText(nextSavingsTarget(wuzhu, perHour))
  return text ? `${text}（按每小时打 ${SAVINGS_KILLS_PER_HOUR} 只竹叶青估算）` : ''
}
