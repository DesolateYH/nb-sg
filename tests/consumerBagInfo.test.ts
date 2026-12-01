import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  bagSellEstimateLine, shopBuyPowerLine, shopResaleLine,
} from '../client/ui/bagInfo'
import { BUYBACK } from '../shared/npc'
import { resaleLoss } from '../shared/priceGuide'

/** 审计接线：背包/商店的三行读数分别来自 economyText / purchaseGuide / tradeGuide。 */
describe('bagInfo：背包与商店页的经济读数桥', () => {
  it('背包报价与逐格卖价同源，坏件数不计', () => {
    expect(bagSellEstimateLine([{ itemId: 'diaopi', count: 2 }] as never))
      .toBe(`全卖可得 ${BUYBACK.diaopi * 2} 五铢`)
    expect(bagSellEstimateLine([{ itemId: 'diaopi', count: NaN }] as never))
      .toBe('全卖可得 0 五铢')
    expect(bagSellEstimateLine(null)).toBe('全卖可得 0 五铢')
  })

  it('购买力按单价取整，坏钱/原型键不画', () => {
    expect(shopBuyPowerLine(60, 'jinchuangyao')).toContain('2 件')
    expect(shopBuyPowerLine(29, 'jinchuangyao')).toBe('')
    expect(shopBuyPowerLine(NaN, 'jinchuangyao')).toBe('')
    expect(shopBuyPowerLine(1000, 'toString' as never)).toBe('')
  })

  it('卖货提示用 resaleLoss 的同一把尺', () => {
    const loss = resaleLoss('jinchuangyao')!
    expect(shopResaleLine('jinchuangyao'))
      .toBe(`卖出再买回亏 ${loss.loss} 五铢，确认要卖吗`)
    expect(shopResaleLine('toString' as never)).toBe('')
  })

  it('Menu 背包页与商店页确实调用了这三条桥', () => {
    const src = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')
    expect(src).toContain('bagSellEstimateLine(v.inventory)')
    expect(src).toContain("shopBuyPowerLine(v.wuzhu, 'jinchuangyao')")
    expect(src).toContain('shopResaleLine(s.itemId)')
  })
})
