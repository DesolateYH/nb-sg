import { describe, expect, it } from 'vitest'
import {
  askVsMarketText,
  perUnitNet,
  soldUnits,
  stallBreakEvenUnits,
  stallNet,
  channelCompare,
  stallProfitText,
  stallVsNpc,
} from '../shared/stallProfit'

describe('soldUnits 摆出去的货按成交率折算卖出件数', () => {
  it('向下取整：成交率按百分比乘件数', () => {
    expect(soldUnits(10, 50)).toBe(5)
    expect(soldUnits(7, 50)).toBe(3)
    expect(soldUnits(10, 100)).toBe(10)
    expect(soldUnits(10, 0)).toBe(0)
  })

  it('成交率夹在 0 到 100 之间', () => {
    expect(soldUnits(10, 150)).toBe(10)
    expect(soldUnits(10, -5)).toBe(0)
  })

  it('件数非法（负数、小数、非安全整数）或成交率非有限时给 0', () => {
    expect(soldUnits(-1, 50)).toBe(0)
    expect(soldUnits(10.5, 50)).toBe(0)
    expect(soldUnits(10, NaN)).toBe(0)
    expect(soldUnits(10, Infinity)).toBe(0)
  })
})

describe('perUnitNet 摊位上一件货成交后卖家实得', () => {
  it('免税额度内原价到手，超出部分按交易税扣', () => {
    expect(perUnitNet(100)).toBe(100) // 恰好是免税额度，不扣
    expect(perUnitNet(300)).toBe(290) // 计税基数 200，税 10
  })

  it('单价非正整数返回 null', () => {
    expect(perUnitNet(0)).toBeNull()
    expect(perUnitNet(2.5)).toBeNull()
    expect(perUnitNet(NaN)).toBeNull()
  })
})

describe('stallNet 一摊的预计净收益：成交额 - 交易税 - 摊位费', () => {
  it('卖出一半：毛收入、税、摊位费与净额都对得上', () => {
    // 单价 300，摆 10 件卖出 5 件；摊位 3 格、摆 30 分钟，摊位费 20+9+15=44
    expect(stallNet(300, 10, 50, 3, 30)).toEqual({
      sold: 5, gross: 1500, tax: 50, fee: 44, net: 1406,
    })
  })

  it('一件没卖也要付摊位费，净额为负', () => {
    expect(stallNet(300, 10, 0, 3, 30)).toEqual({
      sold: 0, gross: 0, tax: 0, fee: 44, net: -44,
    })
  })

  it('单价非法返回 null', () => {
    expect(stallNet(0, 10, 50, 3, 30)).toBeNull()
  })
})

describe('stallBreakEvenUnits 回本要卖出的最少件数', () => {
  it('每件实得覆盖摊位费需要的件数，向上取整', () => {
    // 摊位费 44：单价 300 实得 290 → 1 件即可回本
    expect(stallBreakEvenUnits(300, 3, 30)).toBe(1)
    // 单价 50 实得 50 → 44/50 向上取整为 1
    expect(stallBreakEvenUnits(50, 3, 30)).toBe(1)
    // 单价 20 实得 20 → 44/20 = 2.2，要卖 3 件
    expect(stallBreakEvenUnits(20, 3, 30)).toBe(3)
  })

  it('单价非法返回 null', () => {
    expect(stallBreakEvenUnits(0, 3, 30)).toBeNull()
  })
})

describe('channelCompare 同一件货，摆摊与寄售每件到手谁多', () => {
  it('摆摊按交易税（超过 100 的部分 5%）扣，寄售按 8% 手续费扣，摆摊更省', () => {
    expect(channelCompare(300)).toEqual({ stall: 290, consign: 276, better: 'stall', diff: 14 })
    expect(channelCompare(50)).toEqual({ stall: 50, consign: 46, better: 'stall', diff: 4 })
  })

  it('单价非法返回 null', () => {
    expect(channelCompare(0)).toBeNull()
    expect(channelCompare(2.5)).toBeNull()
  })
})

describe('askVsMarketText 摊位要价与行情均价相比', () => {
  it('高出或低于行情 15% 及以上各给一句提醒，边界 15% 也算', () => {
    expect(askVsMarketText(120, 100)).toBe('要价比行情均价 100 高 20%，可能卖不动')
    expect(askVsMarketText(115, 100)).toBe('要价比行情均价 100 高 15%，可能卖不动')
    expect(askVsMarketText(80, 100)).toBe('要价比行情均价 100 低 20%，可能白让利')
    expect(askVsMarketText(85, 100)).toBe('要价比行情均价 100 低 15%，可能白让利')
  })

  it('差距不到 15% 说接近；要价或行情非法返回空串', () => {
    expect(askVsMarketText(110, 100)).toBe('要价与行情均价 100 接近')
    expect(askVsMarketText(0, 100)).toBe('')
    expect(askVsMarketText(120, 0)).toBe('')
  })
})

describe('stallProfitText 一摊预计收益的一句话', () => {
  it('赚钱、亏钱各说一种，并列出成交、税、摊位费', () => {
    expect(stallProfitText(stallNet(300, 10, 50, 3, 30)))
      .toBe('预计净赚 1406 五铢（成交 1500，交易税 50，摊位费 44）')
    expect(stallProfitText(stallNet(300, 10, 0, 3, 30)))
      .toBe('预计净亏 44 五铢（成交 0，交易税 0，摊位费 44）')
  })

  it('净额为零说不赚不亏；没有数据返回空串', () => {
    expect(stallProfitText({ sold: 1, gross: 44, tax: 0, fee: 44, net: 0 }))
      .toBe('预计不赚不亏（成交 44，交易税 0，摊位费 44）')
    expect(stallProfitText(null)).toBe('')
  })
})

describe('stallVsNpc 摆摊与整批卖给货郎（收购价）对比', () => {
  // 竹笋：货郎收购价 10。摊位 1 格、摆 10 分钟，摊位费 20+3+5=28
  it('摊位卖价够高时摊位更划算', () => {
    expect(stallVsNpc('zhusun', 30, 10, 100, 1, 10)).toEqual({
      stall: 272, npc: 100, better: 'stall', diff: 172,
    })
  })

  it('卖价低、摊位费吃掉利润时货郎更划算', () => {
    expect(stallVsNpc('zhusun', 12, 10, 100, 1, 10)).toEqual({
      stall: 92, npc: 100, better: 'npc', diff: 8,
    })
  })

  it('货郎不收的（货币）、原型链键、单价非法都返回 null', () => {
    expect(stallVsNpc('wuzhu', 30, 10, 100, 1, 10)).toBeNull()
    expect(stallVsNpc('constructor', 30, 10, 100, 1, 10)).toBeNull()
    expect(stallVsNpc('zhusun', 0, 10, 100, 1, 10)).toBeNull()
  })
})
