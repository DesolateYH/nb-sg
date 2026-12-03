/**
 * 摆摊收益估算：一摊摆下来大概能落袋多少五铢（纯数据）。
 *
 * 纯函数，两端都能调；不进协议、不进存档。只做估算，不替代真实成交。
 * 摊位费、交易税、建议价全部复用 stallTrade.ts 与 playerTradeTax.ts 的既有口径，不引入第二套费率。
 * ⚠ 成交率与「摊位费开摊即付、不管卖没卖出」是估算假设（demo 自创）。
 * 计划调用方：摆摊面板的「预计收益」一行（尚未接线）。
 */
import { consignmentPayout } from './consignment'
import { trendChangePct } from './priceTrend'
import { BUYBACK } from './npc'
import { stallFee } from './stallTrade'
import { tradeTax } from './playerTradeTax'

/**
 * 摆出去的货按成交率折算卖出件数，向下取整。
 * 件数须为非负安全整数；成交率夹到 0..100，非有限值按 0 处理。非法件数返回 0。
 */
export function soldUnits(units: number, soldPct: number): number {
  if (!Number.isSafeInteger(units) || units < 0) return 0
  if (!Number.isFinite(soldPct)) return 0
  const pct = Math.min(100, Math.max(0, soldPct))
  return Math.floor((units * pct) / 100)
}

/**
 * 一件货在摊上成交一次，卖家实得 = 单价 - 交易税（playerTradeTax 的口径）。
 * 单价非正整数返回 null。
 */
export function perUnitNet(ask: number): number | null {
  if (!Number.isSafeInteger(ask) || ask < 1) return null
  return tradeTax(ask).net
}

export interface StallNet {
  /** 卖出件数 */
  sold: number
  /** 成交总额 */
  gross: number
  /** 交易税合计（每件单独计税） */
  tax: number
  /** 摊位费，开摊即付 */
  fee: number
  /** gross - tax - fee，可为负 */
  net: number
}

/**
 * 一摊的预计净收益。成交额扣交易税（逐件计），再扣摊位费（不论卖没卖出都付）。
 * 单价非法、或成交额超出安全整数返回 null。
 */
export function stallNet(
  ask: number,
  units: number,
  soldPct: number,
  slots: number,
  durationMin: number,
): StallNet | null {
  const per = perUnitNet(ask)
  if (per === null) return null
  const sold = soldUnits(units, soldPct)
  const gross = sold * ask
  if (!Number.isSafeInteger(gross)) return null
  const tax = sold * (ask - per)
  const fee = stallFee(slots, durationMin)
  return { sold, gross, tax, fee, net: gross - tax - fee }
}

export interface ChannelCompare {
  /** 摆摊每件到手（单价 - 交易税） */
  stall: number
  /** 寄售每件到手（单价 - 寄售手续费） */
  consign: number
  better: 'stall' | 'consign' | 'tie'
  diff: number
}

/**
 * 同一件货、同一个单价，摆摊与寄售每件到手谁多。只比每件实得，不计摊位费与寄售押金。
 * 单价非法返回 null。
 */
export function channelCompare(ask: number): ChannelCompare | null {
  const stall = perUnitNet(ask)
  if (stall === null) return null
  const consign = consignmentPayout(ask)
  const better = stall > consign ? 'stall' : stall < consign ? 'consign' : 'tie'
  return { stall, consign, better, diff: Math.abs(stall - consign) }
}

/**
 * 把一摊的预计收益写成一句玩家能读的话。null 返回空串，调用方据此不画这一行。
 * 净额为正说「净赚」、为负说「净亏」（取绝对值），为零说「不赚不亏」。
 */
export function stallProfitText(sn: StallNet | null): string {
  if (!sn) return ''
  const detail = `成交 ${sn.gross}，交易税 ${sn.tax}，摊位费 ${sn.fee}`
  if (sn.net > 0) return `预计净赚 ${sn.net} 五铢（${detail}）`
  if (sn.net < 0) return `预计净亏 ${-sn.net} 五铢（${detail}）`
  return `预计不赚不亏（${detail}）`
}

/** 要价与行情相差多少百分比以上才提醒。⚠ demo 自创 */
export const ASK_GAP_PCT = 15

/**
 * 摊位要价与行情均价相比：高出或低于 ASK_GAP_PCT 及以上给一句提醒，差距之内说接近。
 * 要价或行情均价非正整数返回空串。
 */
export function askVsMarketText(ask: number, marketAvg: number): string {
  const pct = trendChangePct(marketAvg, ask)
  if (pct === null) return ''
  if (pct >= ASK_GAP_PCT) return `要价比行情均价 ${marketAvg} 高 ${pct}%，可能卖不动`
  if (pct <= -ASK_GAP_PCT) return `要价比行情均价 ${marketAvg} 低 ${-pct}%，可能白让利`
  return `要价与行情均价 ${marketAvg} 接近`
}

/** 摆摊与整批卖给货郎的对比。better 为两者净额中较大的一方，相等为 tie */
export interface StallVsNpc {
  stall: number
  npc: number
  better: 'stall' | 'npc' | 'tie'
  diff: number
}

/**
 * 同样的件数，摆摊净额（stallNet）与整批按货郎收购价卖掉（BUYBACK × 件数）谁多。
 * 货郎不收（货币、原型链键）、单价非法、摆摊算不出时返回 null。
 * 货郎那边不扣摊位费与税，所以这是「摆摊值不值得多跑一趟」的读数，不是严格的结算。
 */
export function stallVsNpc(
  itemId: string,
  ask: number,
  units: number,
  soldPct: number,
  slots: number,
  durationMin: number,
): StallVsNpc | null {
  if (typeof itemId !== 'string' || !Object.prototype.hasOwnProperty.call(BUYBACK, itemId)) return null
  const price = BUYBACK[itemId as keyof typeof BUYBACK]
  if (price === undefined || !Number.isSafeInteger(price) || price < 1) return null
  const sn = stallNet(ask, units, soldPct, slots, durationMin)
  if (!sn) return null
  const npc = Number.isSafeInteger(units) && units >= 0 ? price * units : null
  if (npc === null || !Number.isSafeInteger(npc)) return null
  const better = sn.net > npc ? 'stall' : sn.net < npc ? 'npc' : 'tie'
  return { stall: sn.net, npc, better, diff: Math.abs(sn.net - npc) }
}

/**
 * 回本要卖出的最少件数：摊位费 ÷ 每件实得，向上取整。单价非法返回 null。
 */
export function stallBreakEvenUnits(ask: number, slots: number, durationMin: number): number | null {
  const per = perUnitNet(ask)
  if (per === null) return null
  return Math.ceil(stallFee(slots, durationMin) / per)
}
