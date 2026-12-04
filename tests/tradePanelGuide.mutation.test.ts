import { describe, expect, it } from 'vitest'
import {
  marketTickerText, receiptText, stallRowText, tradeConfirmText,
} from '../client/ui/tradePanelGuide'
import type { Listing } from '../shared/tradeMatch'
import type { MarketQuote } from '../shared/marketQuote'

/** 变异硬化：摊主名长度与类型、件数下界、确认面板的每一道物品/变更守门、行情区间与非法读数。 */
const listing = (over: Record<string, unknown> = {}): Listing =>
  ({
    id: 'l1', sellerId: 'bob', itemId: 'diaopi', price: 52, count: 3, createdAt: 100,
    ...over,
  } as Listing)

const quote = (over: Partial<MarketQuote> = {}): MarketQuote => ({
  itemId: 'diaopi', last: 52, avg: 46, low: 40, high: 60, volume: 10, deals: 2, spreadPct: 43,
  ...over,
} as MarketQuote)

describe('tradePanelGuide 变异硬化', () => {
  it('摊主名 24 个字符照常显示，25 个字符整行不画', () => {
    expect(stallRowText(listing({ sellerId: 'a'.repeat(24) }), 0)).toContain(`摊主 ${'a'.repeat(24)}`)
    expect(stallRowText(listing({ sellerId: 'a'.repeat(25) }), 0)).toBe('')
  })

  it('摊主名不是字符串（数字）时整行不画', () => {
    expect(stallRowText(listing({ sellerId: 12345 }), 0)).toBe('')
  })

  it('件数为 0 的挂单整行不画', () => {
    expect(stallRowText(listing({ count: 0 }), 0)).toBe('')
  })

  it('确认面板：报价为 null 时按空交易处理，不抛错', () => {
    expect(tradeConfirmText(null, [])).toBe('确认交易：五铢 0，物品 0 件')
  })

  it('确认面板：物品列表里的空项、非字符串 id、未知 id、非整数件数都不计入', () => {
    const offer = {
      wuzhu: 10,
      items: [
        null,
        { itemId: ['zhusun'], count: 2 },
        { itemId: 'nope', count: 3 },
        { itemId: 'zhusun', count: 1.5 },
        { itemId: 'zhusun', count: 2 },
      ],
    }
    expect(tradeConfirmText(offer as never, [])).toBe('确认交易：五铢 10，物品 2 件')
  })

  it('确认面板：空文字的变更与空项不算报价变动', () => {
    const offer = { wuzhu: 5, items: [] }
    expect(tradeConfirmText(offer as never, [{ text: '' } as never])).toBe('确认交易：五铢 5，物品 0 件')
    expect(tradeConfirmText(offer as never, [null as never])).toBe('确认交易：五铢 5，物品 0 件')
  })

  it('行情区间低价高于高价，或读数为负，整行不画', () => {
    expect(marketTickerText('diaopi', quote({ low: 60, high: 40 }))).toBe('')
    expect(marketTickerText('diaopi', quote({ spreadPct: -1 }))).toBe('')
  })
})
