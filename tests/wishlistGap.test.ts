import { describe, expect, it } from 'vitest'
import { wishlistGap } from '../shared/merchantBuyPlan'

describe('wishlistGap 买齐愿望清单还差多少五铢', () => {
  it('钱够买齐时缺口为 0', () => {
    expect(wishlistGap(100, [{ itemId: 'jinchuangyao', count: 2 }])).toBe(0)
  })

  it('钱不够时缺口 = 清单全额 - 五铢，按愿望件数全额计价，不看能买到几件', () => {
    // tiejian 120 + jinchuangyao 3 × 30 = 210，手上 100，还差 110
    expect(wishlistGap(100, [
      { itemId: 'tiejian', count: 1 },
      { itemId: 'jinchuangyao', count: 3 },
    ])).toBe(110)
  })

  it('跳过的无效项（货郎不卖、原型链键、件数非法）不计入清单总价', () => {
    expect(wishlistGap(0, [
      { itemId: 'constructor', count: 1 },
      { itemId: 'jinchuangyao', count: 0 },
      { itemId: 'huichengfu', count: 1.5 },
    ])).toBe(0)
  })

  it('清单总价超出安全整数时夹到上限再减五铢', () => {
    expect(wishlistGap(100, [{ itemId: 'jinchuangyao', count: Number.MAX_SAFE_INTEGER }]))
      .toBe(Number.MAX_SAFE_INTEGER - 100)
  })

  it('五铢非法或清单不是数组返回 null', () => {
    expect(wishlistGap(-1, [])).toBeNull()
    expect(wishlistGap(1.5, [])).toBeNull()
    expect(wishlistGap(100, null as unknown as never[])).toBeNull()
  })
})
