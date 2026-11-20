import { describe, it, expect } from 'vitest'
import * as tg from '../shared/tradeGuide'

describe('tradeGuide.resaleWarnText', () => {
  it('warns how much is lost when selling then rebuying an item', () => {
    // 金创药买 30 收 14：卖掉再买回，净亏 30-14=16
    const text = tg.resaleWarnText('jinchuangyao')
    expect(text).toContain('16')
    expect(text).toContain('亏')
  })

  it('returns empty for items not sold/bought or bad ids', () => {
    expect(tg.resaleWarnText('diaopi')).toBe('') // 货郎不卖（只收）
    expect(tg.resaleWarnText('toString' as never)).toBe('')
    expect(tg.resaleWarnText(undefined as never)).toBe('')
  })
})
