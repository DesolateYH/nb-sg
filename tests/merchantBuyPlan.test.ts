import { describe, expect, it } from 'vitest'
import { buyPlan } from '../shared/merchantBuyPlan'
import { STOCK } from '../shared/npc'

describe('buyPlan 按愿望清单顺序算货郎采购计划', () => {
  it('预算够时每一项都买满，剩余五铢为找零', () => {
    const plan = buyPlan(100, [{ itemId: 'jinchuangyao', count: 2 }])
    expect(plan).toEqual({
      lines: [{ itemId: 'jinchuangyao', price: 30, wanted: 2, bought: 2, cost: 60, short: 0 }],
      spent: 60,
      leftover: 40,
    })
  })

  it('按清单顺序花钱：前面买不起的项记为缺口，后面的项照常尝试', () => {
    // tiejian 单价 120 > 预算 100，买不起；jinchuangyao 30 一瓶，买 3 瓶剩 10
    const plan = buyPlan(100, [
      { itemId: 'tiejian', count: 1 },
      { itemId: 'jinchuangyao', count: 3 },
    ])
    expect(plan?.lines.map((l) => [l.itemId, l.bought, l.short])).toEqual([
      ['tiejian', 0, 1],
      ['jinchuangyao', 3, 0],
    ])
    expect(plan?.spent).toBe(90)
    expect(plan?.leftover).toBe(10)
  })

  it('钱不够买满时尽量买，缺口写进 short', () => {
    const plan = buyPlan(100, [{ itemId: 'jinchuangyao', count: 5 }])
    expect(plan?.lines[0]).toEqual({
      itemId: 'jinchuangyao', price: 30, wanted: 5, bought: 3, cost: 90, short: 2,
    })
    expect(plan?.leftover).toBe(10)
  })

  it('跳过货郎不卖的、原型链键、件数非正整数的愿望', () => {
    const plan = buyPlan(100, [
      { itemId: 'constructor', count: 1 },
      { itemId: 'jinchuangyao', count: 0 },
      { itemId: 'huichengfu', count: 1.5 },
      { itemId: 'jinchuangyao', count: 1 },
    ])
    expect(plan?.lines.map((l) => l.itemId)).toEqual(['jinchuangyao'])
    expect(plan?.spent).toBe(30)
  })

  it('愿望清单为空时计划为空，五铢全部留着', () => {
    expect(buyPlan(77, [])).toEqual({ lines: [], spent: 0, leftover: 77 })
  })

  it('五铢非负安全整数才有计划，否则返回 null', () => {
    expect(buyPlan(-1, [])).toBeNull()
    expect(buyPlan(1.5, [])).toBeNull()
    expect(buyPlan(Number.NaN, [])).toBeNull()
    expect(buyPlan(Number.POSITIVE_INFINITY, [])).toBeNull()
  })

  it('清单不是数组返回 null', () => {
    expect(buyPlan(100, null as unknown as never[])).toBeNull()
  })

  it('单价取自货郎售价表，不在表里的价格不会被臆造', () => {
    const plan = buyPlan(10_000, [{ itemId: 'tiejian', count: 1 }])
    expect(plan?.lines[0].price).toBe(STOCK.tiejian)
  })
})
