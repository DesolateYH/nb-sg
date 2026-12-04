import { describe, expect, it } from 'vitest'
import { tradeTaxSummary, tradeTaxText } from '../shared/tradeTaxSummary'

describe('交易税合计变异硬化（tradeTaxSummary）', () => {
  it('0 五铢是合法成交：计 1 笔，税与免税均为 0', () => {
    expect(tradeTaxSummary([0])).toEqual({ trades: 1, gross: 0, tax: 0, exempt: 0, effectiveBps: 0 })
  })

  it('小数金额被跳过，不计笔数', () => {
    expect(tradeTaxSummary([1.5]).trades).toBe(0)
  })

  it('非数组输入返回全零，不抛错', () => {
    expect(tradeTaxSummary(null as unknown as number[])).toEqual({
      trades: 0, gross: 0, tax: 0, exempt: 0, effectiveBps: 0,
    })
  })

  it('单笔 300 的免税额度恰为 100（按笔封顶，不随合计变化）', () => {
    expect(tradeTaxSummary([300]).exempt).toBe(100)
  })

  it('综合税率向下取整：10 / 350 为 285 万分比，不四舍五入成 286', () => {
    expect(tradeTaxSummary([50, 300]).effectiveBps).toBe(285)
  })

  it('没有成交时文案为空串，有成交时写出两位小数的税率', () => {
    expect(tradeTaxText(tradeTaxSummary([]))).toBe('')
    expect(tradeTaxText(tradeTaxSummary([300]))).toBe('1 笔成交共交税 10 五铢（综合税率 3.33%）')
  })
})
