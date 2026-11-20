import { describe, it, expect } from 'vitest'
import * as pg from '../shared/purchaseGuide'

describe('purchaseGuide.wuzhuPurchases', () => {
  it('counts how many units of a stock item current wuzhu can buy', () => {
    // 100 五铢 / 金创药 30 = 3 瓶（向下取整）
    expect(pg.wuzhuPurchases(100, 'jinchuangyao')).toBe(3)
    // 500 / 护玉符 600 = 0（买不起）
    expect(pg.wuzhuPurchases(500, 'huyufu')).toBe(0)
  })

  it('returns 0 for bad counts / non-stock items', () => {
    expect(pg.wuzhuPurchases(NaN, 'jinchuangyao')).toBe(0)
    expect(pg.wuzhuPurchases(100, 'toString' as never)).toBe(0)
    expect(pg.wuzhuPurchases(Infinity, 'jinchuangyao')).toBe(0)
  })
})
