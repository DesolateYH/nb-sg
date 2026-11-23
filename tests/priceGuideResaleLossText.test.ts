import { describe, it, expect } from 'vitest'
import * as pg from '../shared/priceGuide'

describe('priceGuide.resaleLossText', () => {
  it('renders a one-line resale-loss hint for a stock item', () => {
    // 金创药：买 30 / 收 14 → 亏 16 (53%)
    expect(pg.resaleLossText('jinchuangyao')).toBe('买 30 · 卖出回收 14 · 转手亏 16（53%）')
    // 回城符：买 60 / 收 28 → 亏 32 (53%)
    expect(pg.resaleLossText('huichengfu')).toBe('买 60 · 卖出回收 28 · 转手亏 32（53%）')
  })

  it('returns empty string for unknown / prototype / non-string ids', () => {
    expect(pg.resaleLossText('diaopi')).toBe('')
    expect(pg.resaleLossText('toString' as never)).toBe('')
    expect(pg.resaleLossText(undefined as never)).toBe('')
  })
})
