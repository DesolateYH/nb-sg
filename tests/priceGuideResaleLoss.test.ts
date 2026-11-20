import { describe, it, expect } from 'vitest'
import * as pg from '../shared/priceGuide'

describe('priceGuide.resaleLoss', () => {
  it('reports buy price, buyback price, absolute loss and loss percent for a stock item', () => {
    // 金创药：买 30 / 收 14 → 亏 16，亏 53%
    expect(pg.resaleLoss('jinchuangyao')).toEqual({
      buy: 30, sell: 14, loss: 16, lossPct: 53,
    })
    // 回城符：买 60 / 收 28 → 亏 32，约 53%
    expect(pg.resaleLoss('huichengfu')).toEqual({
      buy: 60, sell: 28, loss: 32, lossPct: 53,
    })
  })

  it('returns null for unknown ids, prototype keys and non-string inputs', () => {
    expect(pg.resaleLoss('diaopi')).toBeNull() // 货郎不卖的东西
    expect(pg.resaleLoss('toString' as never)).toBeNull()
    expect(pg.resaleLoss('__proto__' as never)).toBeNull()
    expect(pg.resaleLoss(undefined as never)).toBeNull()
    expect(pg.resaleLoss(['jinchuangyao'] as never)).toBeNull()
  })
})
