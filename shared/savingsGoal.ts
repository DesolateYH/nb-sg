import { ITEMS } from './items'
import { STOCK } from './npc'
import { mobYield } from './priceGuide'
import type { MobType } from './types'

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

export interface SavingsTarget {
  itemId: string
  /** 货郎售价 */
  price: number
  etaMin: number
}

/**
 * 下一件要攒的货：货郎卖的东西里，余额还买不起的那件中最便宜的一件（先攒便宜的，见效快）。
 * 价格相同按货郎售价表的书写顺序。全都买得起、或每小时进账非法返回 null。
 */
export function nextSavingsTarget(balance: number, perHour: number): SavingsTarget | null {
  if (!Number.isSafeInteger(balance) || balance < 0) return null
  let best: { itemId: string; price: number } | null = null
  for (const id of Object.keys(STOCK)) {
    const price = STOCK[id as keyof typeof STOCK]
    if (typeof price !== 'number' || !Number.isSafeInteger(price) || price < 1) continue
    if (price <= balance) continue
    if (best === null || price < best.price) best = { itemId: id, price }
  }
  if (best === null) return null
  const etaMin = savingsEtaMin(balance, best.price, perHour)
  if (etaMin === null) return null
  return { itemId: best.itemId, price: best.price, etaMin }
}

/**
 * 按打怪估算每小时进账：每只怪的期望五铢（priceGuide.mobYield）× 每小时击杀数。
 * 击杀数须为正安全整数；怪物不认识或期望为 0 时返回 null（无法估算，不伪造数字）。
 */
export function hourlyIncomeFromMobs(type: MobType, killsPerHour: number): number | null {
  if (!Number.isSafeInteger(killsPerHour) || killsPerHour < 1) return null
  const per = mobYield(type)
  if (per <= 0) return null
  return per * killsPerHour
}

/**
 * 攒钱进度的整数百分比（余额 ÷ 目标价，向下取整），封顶 100 以免进度条画出框外。
 * 余额为非负安全整数、目标价为正安全整数，否则返回 null。
 */
export function savingsProgressPct(balance: number, price: number): number | null {
  if (!Number.isSafeInteger(balance) || balance < 0) return null
  if (!Number.isSafeInteger(price) || price < 1) return null
  return Math.min(100, Math.floor((balance * 100) / price))
}

/**
 * 攒钱目标的一句话。没有目标、物品不认识（原型链键等）返回空串。
 * etaMin 为 0 时说「钱已经够了」，否则说还差多少分钟。
 */
export function savingsTargetText(t: SavingsTarget | null): string {
  if (!t || typeof t.itemId !== 'string') return ''
  if (!Object.prototype.hasOwnProperty.call(ITEMS, t.itemId)) return ''
  const head = `下一件想买：${ITEMS[t.itemId as keyof typeof ITEMS].name}（${t.price} 五铢）`
  return t.etaMin <= 0 ? `${head}，钱已经够了` : `${head}，还差约 ${t.etaMin} 分钟`
}
