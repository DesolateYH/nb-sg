/**
 * 攒钱目标：按每小时进账估算攒到一件货还要多久（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。只读数字，不改余额。
 * 每小时进账由调用方给出，例如按 shared/mobs.ts 的期望掉落估出来；本函数不自己估。
 * 计划调用方：货郎商店页「攒钱目标」那一行（尚未接线）。
 */

/**
 * 余额为 balance、目标价为 price、每小时进账为 perHour 时，还要多少分钟才够买。
 * 余额已够返回 0；结果向上取整（不提前承诺）。
 * 余额为非负安全整数、目标价为正安全整数、每小时进账为正有限数；任一不合法返回 null。
 */
export function savingsEtaMin(balance: number, price: number, perHour: number): number | null {
  if (!Number.isSafeInteger(balance) || balance < 0) return null
  if (!Number.isSafeInteger(price) || price < 1) return null
  if (typeof perHour !== 'number' || !Number.isFinite(perHour) || perHour <= 0) return null
  if (balance >= price) return 0
  return Math.ceil(((price - balance) * 60) / perHour)
}
