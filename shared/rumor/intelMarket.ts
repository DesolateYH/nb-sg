/**
 * 情报行情 —— 买一条消息要花多少钱、要多少声望，纯数据。
 *
 * ⚠ 价格与门槛 demo 自创。不进协议存档。
 */
export interface Intel {
  price: number
  minRep: number
  text: string
}

export const INTEL: Record<string, Intel> = {
  'road': { price: 20, minRep: 0, text: '通往溪谷的渡口什么时候开。' },
  'ore': { price: 40, minRep: 10, text: '赤铁矿脉在崖面哪一段。' },
  'stele': { price: 80, minRep: 30, text: '刻「守」字的碑底下有什么。' },
}

const has = (v: unknown): v is string =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(INTEL, v)

const clean = (v: number): number =>
  Number.isFinite(v) && v >= 0 && Number.isInteger(v) ? v : -1

/** 情报价格 */
export function intelPrice(id: unknown): number {
  return has(id) ? INTEL[id].price : 0
}

/** 声望带来的减价额 */
export function intelDiscount(id: unknown, rep: number): number {
  if (!has(id)) return 0
  const r = clean(rep)
  if (r < 0) return 0
  return Math.min(Math.floor(INTEL[id].price / 2), Math.floor(r / 100))
}

/** 是否买得起且声望够 */
export function intelBuy(id: unknown, wuzhu: number, rep: number = 0): boolean {
  if (!has(id)) return false
  const e = INTEL[id]
  const price = e.price - intelDiscount(id, rep)
  return clean(wuzhu) >= price && clean(rep) >= e.minRep
}

/** 全部情报 id */
export function intelTopics(): string[] {
  return Object.keys(INTEL)
}

/** 一行可读，未知给空串 */
export function intelLine(id: unknown): string {
  if (!has(id)) return ''
  const e = INTEL[id]
  return `${e.text}（${e.price} 五铢，声望 ${e.minRep}）`
}
