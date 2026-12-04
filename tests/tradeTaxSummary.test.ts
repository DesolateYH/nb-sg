import { describe, expect, it } from 'vitest'
import { tradeTaxSummary, tradeTaxText } from '../shared/tradeTaxSummary'
import { tradeTax, TRADE_TAX_EXEMPT } from '../shared/playerTradeTax'

describe('tradeTaxSummary 一批成交的交易税合计', () => {
  it('没有成交时全部为零，综合税率为 0', () => {
    expect(tradeTaxSummary([])).toEqual({ trades: 0, gross: 0, tax: 0, exempt: 0, effectiveBps: 0 })
  })

  it('逐笔按 tradeTax 计税后合计，免税额度按每笔各算一次', () => {
    // 50：全额免税；300：计税基数 200，税 10。合计成交 350、税 10、免税 50 + 100 = 150
    // 综合税率 10 / 350 = 285.7 万分比，向下取整为 285
    expect(tradeTaxSummary([50, 300])).toEqual({
      trades: 2, gross: 350, tax: 10, exempt: 150, effectiveBps: 285,
    })
  })

  it('非法金额（负数、小数、NaN、非数字）跳过，不计入笔数', () => {
    expect(tradeTaxSummary([-5, 1.5, Number.NaN, '300' as unknown as number, 300])).toEqual({
      trades: 1, gross: 300, tax: 10, exempt: TRADE_TAX_EXEMPT, effectiveBps: 333,
    })
  })

  it('合计超出安全整数时成交额夹到上限，税额仍按逐笔精确相加', () => {
    const big = Number.MAX_SAFE_INTEGER
    const s = tradeTaxSummary([big, big])
    expect(s.gross).toBe(Number.MAX_SAFE_INTEGER)
    expect(s.tax).toBe(2 * tradeTax(big).tax)
  })

  it('全是免税小额时综合税率为 0，免税合计等于成交合计', () => {
    expect(tradeTaxSummary([10, 20, 30])).toEqual({
      trades: 3, gross: 60, tax: 0, exempt: 60, effectiveBps: 0,
    })
  })
})

describe('tradeTaxText 把合计写成一句玩家能读的话', () => {
  it('没有成交返回空串，调用方据此不画这一行', () => {
    expect(tradeTaxText(tradeTaxSummary([]))).toBe('')
  })

  it('写明笔数、交税额与综合税率（两位小数）', () => {
    expect(tradeTaxText(tradeTaxSummary([300]))).toBe('1 笔成交共交税 10 五铢（综合税率 3.33%）')
  })
})
