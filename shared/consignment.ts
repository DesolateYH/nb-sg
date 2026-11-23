/**
 * 寄售行：上架押金、成交手续费与卖家实收（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。真正的寄售单持久化是 tier 4，见 DEFERRED.md。
 * ⚠ 费率、押金、时长上限全是 demo 自创，官方考据文档没有寄售行数据。
 */
import { ITEMS } from './items'
import type { ItemId } from './types'

export const CONSIGNMENT_COMMISSION_BPS = 800 // 万分比：8%
export const CONSIGNMENT_DEPOSIT_BASE = 10
export const CONSIGNMENT_DEPOSIT_PER_SLOT = 2
export const CONSIGNMENT_DEPOSIT_PER_HOUR = 4
export const CONSIGNMENT_MIN_DURATION_MIN = 30
export const CONSIGNMENT_MAX_DURATION_MIN = 720 // 12 小时
export const MAX_CONSIGN_SLOTS = 12

function clampDuration(raw: number): number {
  if (typeof raw !== 'number' || !Number.isSafeInteger(raw)) return CONSIGNMENT_MIN_DURATION_MIN
  return Math.min(CONSIGNMENT_MAX_DURATION_MIN, Math.max(CONSIGNMENT_MIN_DURATION_MIN, raw))
}

function clampSlots(raw: number): number {
  if (typeof raw !== 'number' || !Number.isSafeInteger(raw)) return 1
  return Math.min(MAX_CONSIGN_SLOTS, Math.max(1, raw))
}

/**
 * 成交手续费 = 8%，向下取整。
 *
 * 用「整百部分 × 8 + 余数部分 × 8 ÷ 100」的整数算式，而不是 price / 12.5 或
 * price * 800 / 10000：前者在大额上会因 IEEE-754 把商四舍五入到整数而多收 1 五铢，
 * 后者会让乘法溢出安全整数范围。两段都不超过 MAX_SAFE_INTEGER，结果精确。
 */
export function commission(salePrice: number): number {
  if (typeof salePrice !== 'number' || !Number.isSafeInteger(salePrice) || salePrice < 0) return 0
  const hundreds = Math.floor(salePrice / 100)
  const remainder = salePrice % 100
  return hundreds * (CONSIGNMENT_COMMISSION_BPS / 100) +
    Math.floor((remainder * CONSIGNMENT_COMMISSION_BPS) / 10000)
}

/** 卖家实收 = 成交额 - 手续费，保证两者相加恰好等于成交额。 */
export function consignmentPayout(salePrice: number): number {
  if (typeof salePrice !== 'number' || !Number.isSafeInteger(salePrice) || salePrice < 0) return 0
  return salePrice - commission(salePrice)
}

/** 货币不能寄售；未知 id、原型链键、非字符串也拒绝。 */
export function isListable(id: ItemId): boolean {
  if (typeof id !== 'string') return false
  if (!Object.prototype.hasOwnProperty.call(ITEMS, id)) return false
  return ITEMS[id].kind !== 'currency'
}

/** 上架押金 = 10 + 每格 2 + 每整小时 4；格数与时长都被夹进合法区间。 */
export function consignmentDeposit(slots: number, durationMin: number): number {
  const s = clampSlots(slots)
  const d = clampDuration(durationMin)
  return (
    CONSIGNMENT_DEPOSIT_BASE +
    CONSIGNMENT_DEPOSIT_PER_SLOT * s +
    CONSIGNMENT_DEPOSIT_PER_HOUR * Math.floor(d / 60)
  )
}

/** 到期时间 = 上架时刻 + 托管分钟数 × 60000；溢出夹到 MAX_SAFE_INTEGER。 */
export function consignmentExpiry(listedAt: number, durationMin: number): number {
  if (typeof listedAt !== 'number' || !Number.isSafeInteger(listedAt)) return 0
  const next = listedAt + clampDuration(durationMin) * 60000
  return Number.isSafeInteger(next) ? next : Number.MAX_SAFE_INTEGER
}
