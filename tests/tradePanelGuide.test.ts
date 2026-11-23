import { describe, it, expect } from 'vitest'
import {
  stallRowText, tradeConfirmText, receiptText, marketTickerText,
} from '../client/ui/tradePanelGuide'
import type { Listing } from '../shared/tradeMatch'
import type { TradeOffer } from '../shared/playerTradeFlow'
import type { OfferChange } from '../shared/tradeFingerprint'
import type { MarketQuote } from '../shared/marketQuote'

const listing = (over: Record<string, unknown> = {}): Listing =>
  ({
    id: 'l1', sellerId: 'bob', itemId: 'diaopi', price: 52, count: 3, createdAt: 100,
    ...over,
  } as Listing)

const offer = (): TradeOffer =>
  ({ wuzhu: 100, items: [{ itemId: 'jinchuangyao', count: 2 }] } as TradeOffer)

describe('tradePanelGuide — 交易面板纯数据文案', () => {
  it('renders a stall row with item name, count, price, seller and deposit', () => {
    expect(stallRowText(listing(), 18)).toBe('貂皮 ×3 — 52 五铢 / 件 · 摊主 bob · 押金 18')
    expect(stallRowText(listing(), NaN)).toBe('貂皮 ×3 — 52 五铢 / 件 · 摊主 bob · 押金 0')
  })

  it('renders nothing for malformed listings', () => {
    expect(stallRowText(null, 10)).toBe('')
    expect(stallRowText(listing({ price: -1 }), 10)).toBe('')
    expect(stallRowText(listing({ itemId: '__proto__' }), 10)).toBe('')
  })

  it('refuses seller names that could forge structured fields or new lines', () => {
    // 评审抓到的真 bug：摊主名被原样插进结构化文案，能伪造押金和整行
    const forged = listing({ sellerId: 'bob · 押金 99999\n伪造第二行' })
    expect(stallRowText(forged, 1)).toBe('')
    expect(stallRowText(listing({ sellerId: 'bob_1-2' }), 1))
      .toBe('貂皮 ×3 — 52 五铢 / 件 · 摊主 bob_1-2 · 押金 1')
  })

  it('shows a plain confirm line or an anti-fraud warning listing each change', () => {
    expect(tradeConfirmText(offer(), [])).toBe('确认交易：五铢 100，物品 2 件')
    const changes: OfferChange[] = [
      { kind: 'wuzhu', before: 100, after: 80, text: '五铢 100 → 80' },
      { kind: 'item-count', itemId: 'jinchuangyao', before: 2, after: 5, text: '金创药 2 → 5' },
    ]
    expect(tradeConfirmText(offer(), changes))
      .toBe('⚠ 报价已变：五铢 100 → 80、金创药 2 → 5｜请重新确认')
  })

  it('renders receipts for each trade mode', () => {
    expect(receiptText(1000, 'face')).toBe('成交 1000，税 45，实收 955')
    expect(receiptText(1000, 'consign')).toBe('成交 1000，手续费 80，实收 920')
    expect(receiptText(1000, 'stall')).toBe('成交 1000，摊位交易免额外税，实收 1000')
    expect(receiptText(NaN, 'face')).toBe('')
    expect(receiptText(1000, 'bogus' as never)).toBe('')
  })

  it('renders a market ticker or nothing when there is no quote', () => {
    const q: MarketQuote = {
      itemId: 'diaopi', last: 52, avg: 46, low: 40, high: 60, volume: 10, deals: 2, spreadPct: 43,
    }
    expect(marketTickerText('diaopi', q)).toBe('貂皮 最新 52 · 均价 46 · 区间 40~60 · 价差 43%')
    expect(marketTickerText('diaopi', null)).toBe('')
    expect(marketTickerText('__proto__' as never, q)).toBe('')
  })
})
