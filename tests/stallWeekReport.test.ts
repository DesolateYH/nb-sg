import { describe, expect, it } from 'vitest'
import { stallWeekReport, stallWeekText } from '../shared/stallWeekReport'
import type { ReasonTotal } from '../shared/weeklyLedger'

const row = (reason: ReasonTotal['reason'], dir: 1 | -1, amount: number): ReasonTotal =>
  ({ reason, label: reason, dir, amount })

describe('stallWeekReport 摆摊周报的进出汇总', () => {
  it('只取摆摊成交与摊位费，其它原因（货郎、交易税、掉落）不进摆摊账', () => {
    const rows = [
      row('shop_sell', 1, 500),
      row('stall_sale', 1, 300),
      row('trade_tax', -1, 10),
      row('stall_fee', -1, 45),
      row('mob_drop', 1, 900),
    ]
    expect(stallWeekReport(rows)).toEqual({ sales: 300, fees: 45, net: 255 })
  })

  it('本周没有摆摊记录时三项都为 0', () => {
    expect(stallWeekReport([row('shop_buy', -1, 30)])).toEqual({ sales: 0, fees: 0, net: 0 })
  })

  it('金额非正或非安全整数的行当作 0', () => {
    expect(stallWeekReport([
      row('stall_sale', 1, -5),
      row('stall_fee', -1, 2.5),
    ])).toEqual({ sales: 0, fees: 0, net: 0 })
  })

  it('输入不是数组返回 null', () => {
    expect(stallWeekReport(null as unknown as ReasonTotal[])).toBeNull()
  })
})

describe('stallWeekText 把摆摊周报写成一句玩家能读的话', () => {
  it('净赚写「净赚」，净亏取绝对值写「净亏」，持平写「不赚不亏」', () => {
    expect(stallWeekText({ sales: 300, fees: 45, net: 255 }))
      .toBe('本周摆摊卖出 300 五铢，摊位费 45 五铢，净赚 255 五铢')
    expect(stallWeekText({ sales: 20, fees: 45, net: -25 }))
      .toBe('本周摆摊卖出 20 五铢，摊位费 45 五铢，净亏 25 五铢')
    expect(stallWeekText({ sales: 45, fees: 45, net: 0 }))
      .toBe('本周摆摊卖出 45 五铢，摊位费 45 五铢，不赚不亏')
  })

  it('本周没有摆摊记录或报告为 null 时返回空串，调用方据此不画这一行', () => {
    expect(stallWeekText({ sales: 0, fees: 0, net: 0 })).toBe('')
    expect(stallWeekText(null)).toBe('')
  })
})
