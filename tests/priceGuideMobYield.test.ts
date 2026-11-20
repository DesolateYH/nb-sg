import { describe, it, expect } from 'vitest'
import * as pg from '../shared/priceGuide'

describe('priceGuide.mobYield', () => {
  it('computes expected wuzhu per kill from the drop table (chance * midpoint)', () => {
    // 竹叶青：wuzhu chance 1, min 10 max 20 → 期望 15
    expect(pg.mobYield('zhuyeqing')).toBe(15)
    // 小红猪：chance 1, min 35 max 65 → 期望 50
    expect(pg.mobYield('xiaohongzhu')).toBe(50)
  })

  it('returns 0 for unknown / prototype / non-string mob types', () => {
    expect(pg.mobYield('toString' as never)).toBe(0)
    expect(pg.mobYield('nope' as never)).toBe(0)
    expect(pg.mobYield(undefined as never)).toBe(0)
  })

  it('ignores the non-wuzhu drops', () => {
    // 小猕猴 wuzhu 15..30 → 22.5，但还有皮/回城符/秘籍；只算五铢
    expect(pg.mobYield('xiaomihou')).toBe(22.5)
  })
})
