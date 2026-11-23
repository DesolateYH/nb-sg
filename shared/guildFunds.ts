/**
 * 帮会资金捐献（纯数据，全新帮会玩法）。
 *
 * 两端可共用；不进协议、不进存档。只产出预览与派生值，
 * 真实的扣钱 / 加资金 / 每日重置归服务端（见 DEFERRED.md）。
 * ⚠ 单价、贡献、上限、每日次数全是 demo 自创——官方无帮会捐献表考据。
 */

/** 一份捐献消耗的五铢。⚠ demo 自创：100 */
export const DONATION_UNIT_COST = 100

/** 每份捐献给成员带来的帮会贡献点。⚠ demo 自创：5 */
export const CONTRIBUTION_PER_UNIT = 5

/** 单次捐献的份数范围。⚠ demo 自创：1~20 份 */
export const DONATION_MIN_UNITS = 1
export const DONATION_MAX_UNITS = 20

/** 帮会资金上限，防止逼近安全整数。⚠ demo 自创：1,000,000 */
export const FUNDS_CAP = 1_000_000

/** 每成员每日捐献次数上限。⚠ demo 自创：3 */
export const DAILY_DONATION_LIMIT = 3

/** 份数 → 花费。仅正整数份数有效，其余给 0 */
export function donationCost(units: number): number {
  if (!Number.isSafeInteger(units) || units < DONATION_MIN_UNITS) return 0
  return units * DONATION_UNIT_COST
}

/** 份数 → 帮会贡献点。仅正整数份数有效，其余给 0 */
export function donationContribution(units: number): number {
  if (!Number.isSafeInteger(units) || units < DONATION_MIN_UNITS) return 0
  return units * CONTRIBUTION_PER_UNIT
}

/** 把份数规范到合法区间；超界 / 非整数 / 坏值一律给 0（表示不能捐） */
export function normalizeDonationUnits(units: number): number {
  if (!Number.isSafeInteger(units)) return 0
  if (units < DONATION_MIN_UNITS || units > DONATION_MAX_UNITS) return 0
  return units
}

/**
 * 当前资金加一笔捐款后的结果。当前资金非法（NaN/负数/非安全整数）归零；
 * 捐款额非法（<=0/NaN/非安全整数）则原样返回当前资金，不凭空加钱。
 * 全程夹到 FUNDS_CAP，逼近安全整数上界也不会溢出。
 */
export function fundsAfterDonation(currentFunds: number, amount: number): number {
  if (!Number.isSafeInteger(currentFunds) || currentFunds < 0) return 0
  if (!Number.isSafeInteger(amount) || amount <= 0) return currentFunds
  const sum = Math.min(currentFunds + amount, FUNDS_CAP)
  return Number.isSafeInteger(sum) ? sum : FUNDS_CAP
}

export interface DonationPreview {
  valid: boolean
  units: number
  cost: number
  contribution: number
  newFunds: number
  capped: boolean
  text: string
}

/** 捐献预览：非法份数给 valid=false 与范围提示；合法份数给出花费/贡献/新资金/是否封顶 */
export function donationPreview(units: number, currentFunds: number): DonationPreview {
  const u = normalizeDonationUnits(units)
  if (u === 0) {
    return {
      valid: false, units: 0, cost: 0, contribution: 0, newFunds: 0, capped: false,
      text: `捐献份数需为 ${DONATION_MIN_UNITS}~${DONATION_MAX_UNITS} 的整数`,
    }
  }
  const cost = donationCost(u)
  const contribution = donationContribution(u)
  const newFunds = fundsAfterDonation(currentFunds, cost)
  return {
    valid: true,
    units: u,
    cost,
    contribution,
    newFunds,
    capped: newFunds >= FUNDS_CAP,
    text: `捐 ${cost} 五铢，帮会资金 ${newFunds}，贡献 +${contribution}`,
  }
}

/** 今日剩余可捐次数。已用次数非安全整数或为负给 0，超上限也夹到 0 */
export function donationQuota(usedToday: number): number {
  if (!Number.isSafeInteger(usedToday) || usedToday < 0) return 0
  return Math.max(0, DAILY_DONATION_LIMIT - usedToday)
}
