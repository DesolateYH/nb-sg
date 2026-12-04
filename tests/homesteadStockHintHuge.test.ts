import { describe, it, expect } from 'vitest'
import { stockHint, HOMESTEAD_STOCK_CAP } from '../shared/homestead/stockHint'

describe('stockHint 超大计数应按满额处理，而不是回落到 0', () => {
  it('计数 1e300 为满额，文案显示 cap/cap', () => {
    const h = stockHint(1e300)
    expect(h.level).toBe('full')
    expect(h.text).toBe(`产出囤满 ${HOMESTEAD_STOCK_CAP}/${HOMESTEAD_STOCK_CAP}，先去背包取用再收菜`)
  })

  it('计数 2**53（超过安全整数）同样为满额', () => {
    expect(stockHint(2 ** 53).level).toBe('full')
  })

  it('既有行为不变：0 为 ok，48 为 near，60 为 full', () => {
    expect(stockHint(0).level).toBe('ok')
    expect(stockHint(48).level).toBe('near')
    expect(stockHint(60).level).toBe('full')
  })

  it('非有限计数（Infinity）仍按 0 处理，不当满额', () => {
    expect(stockHint(Number.POSITIVE_INFINITY).level).toBe('ok')
  })
})
