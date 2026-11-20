/**
 * 交易面板的**纯数据文案**：只算「显示什么字」，不碰 Phaser / DOM。
 * 和 client/ui/travelGuide.ts 同一条规矩：实际画法在别处，这里能直接单测。
 *
 * 文案格式是 demo 自创；数字全部复用 shared 层的纯函数与既有价表，不另算一套。
 */
import { ITEMS } from '../../shared/items'
import type { ItemId } from '../../shared/types'
import type { Listing } from '../../shared/tradeMatch'
import type { TradeOffer } from '../../shared/playerTradeFlow'
import type { OfferChange } from '../../shared/tradeFingerprint'
import type { MarketQuote } from '../../shared/marketQuote'
import { tradeTax } from '../../shared/playerTradeTax'
import { commission, consignmentPayout } from '../../shared/consignment'

function itemName(id: unknown): string | null {
  if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(ITEMS, id)) return null
  return ITEMS[id as ItemId].name
}

function safeAmount(n: number): number {
  return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? n : 0
}

/**
 * 摊主名来自别的玩家，不可原样插进结构化文案：换行或「· 押金」之类分隔符
 * 能伪造出一整行假押金。只允许纯 ASCII 标识符，其余一律拒绝（不画这行）。
 */
function safeSellerId(id: unknown): string {
  if (typeof id !== 'string' || id.length === 0 || id.length > 24) return ''
  return /^[A-Za-z0-9_-]+$/.test(id) ? id : ''
}

/** 摊位列表的一行；挂单非法时返回空串（调用方据此不画这行）。 */
export function stallRowText(listing: Listing | null, fee: number): string {
  if (!listing || typeof listing !== 'object') return ''
  const name = itemName(listing.itemId)
  if (!name) return ''
  if (!Number.isSafeInteger(listing.price) || listing.price < 1) return ''
  if (!Number.isSafeInteger(listing.count) || listing.count < 1) return ''
  const seller = safeSellerId(listing.sellerId)
  if (!seller) return ''
  return `${name} ×${listing.count} — ${listing.price} 五铢 / 件 · 摊主 ${seller} · 押金 ${safeAmount(fee)}`
}

/** 确认面板文案：无变更给普通确认行；有变更逐条列出诈骗风险并要求重新确认。 */
export function tradeConfirmText(offer: TradeOffer | null, changes: readonly OfferChange[]): string {
  const o = offer && typeof offer === 'object' ? offer : null
  const wuzhu = o ? safeAmount(o.wuzhu) : 0
  const items = o && Array.isArray(o.items)
    ? o.items.filter(
        (it) => it && typeof it.itemId === 'string' &&
          Object.prototype.hasOwnProperty.call(ITEMS, it.itemId) &&
          Number.isSafeInteger(it.count) && it.count > 0,
      )
    : []
  const lines = Array.isArray(changes)
    ? changes.filter((c) => c && typeof c.text === 'string' && c.text.length > 0).map((c) => c.text)
    : []
  if (lines.length > 0) return `⚠ 报价已变：${lines.join('、')}｜请重新确认`
  const totalItems = items.reduce((sum, it) => sum + it.count, 0)
  return `确认交易：五铢 ${wuzhu}，物品 ${totalItems} 件`
}

/** 成交流水的一行；金额非法或模式未知返回空串。 */
export function receiptText(salePrice: number, mode: 'face' | 'stall' | 'consign'): string {
  if (typeof salePrice !== 'number' || !Number.isSafeInteger(salePrice) || salePrice < 0) return ''
  if (mode === 'face') {
    const t = tradeTax(salePrice)
    return `成交 ${salePrice}，税 ${t.tax}，实收 ${t.net}`
  }
  if (mode === 'consign') {
    return `成交 ${salePrice}，手续费 ${commission(salePrice)}，实收 ${consignmentPayout(salePrice)}`
  }
  if (mode === 'stall') return `成交 ${salePrice}，摊位交易免额外税，实收 ${salePrice}`
  return ''
}

/** 行情跑马灯的一行；无有效报价返回空串（调用方据此不画）。 */
export function marketTickerText(itemId: ItemId, quote: MarketQuote | null): string {
  const name = itemName(itemId)
  if (!name || !quote || typeof quote !== 'object' || quote.itemId !== itemId) return ''
  const nums = [quote.last, quote.avg, quote.low, quote.high, quote.spreadPct]
  if (nums.some((n) => !Number.isSafeInteger(n) || n < 0) || quote.low > quote.high) return ''
  return `${name} 最新 ${quote.last} · 均价 ${quote.avg} · 区间 ${quote.low}~${quote.high} · 价差 ${quote.spreadPct}%`
}
