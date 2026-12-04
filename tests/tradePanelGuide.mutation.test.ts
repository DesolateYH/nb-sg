import { describe, expect, it } from 'vitest'
import { marketTickerText, receiptText, stallRowText } from '../client/ui/tradePanelGuide'
import type { Listing } from '../shared/tradeMatch'
import type { MarketQuote } from '../shared/marketQuote'

/** 变异硬化：物品 id 必须是字符串键、价格与件数的下界（1 件 / 1 五铢 起步）、收款负数、区间等值。 */
const listing = (over: Record<string, unknown> = {}): Listing =>
  ({
    id: 'l1', sellerId: 'bob', itemId: 'diaopi', price: 52, count: 3, createdAt: 100,
    ...over,
  } as Listing)

describe('tradePanelGuide 变异硬化', () => {
  it('物品 id 是数组等强转值时不认，即便字符串形式是真实物品', () => {
    expect(stallRowText(listing({ itemId: ['diaopi'] }), 0)).toBe('')
  })

  it('最低合法价格与件数（1 五铢、1 件）照常给出一行', () => {
    expect(stallRowText(listing({ price: 1, count: 1 }), 0))
      .toBe('貂皮 ×1 — 1 五铢 / 件 · 摊主 bob · 押金 0')
  })

  it('收款为 0 时照常写出，不当成坏输入', () => {
    expect(receiptText(0, 'face')).not.toBe('')
  })

  it('最低价与最高价相等的区间照常显示', () => {
    const q: MarketQuote = {
      itemId: 'diaopi', last: 50, avg: 50, low: 50, high: 50, volume: 1, deals: 1, spreadPct: 0,
    }
    expect(marketTickerText('diaopi', q)).toBe('貂皮 最新 50 · 均价 50 · 区间 50~50 · 价差 0%')
  })
})
