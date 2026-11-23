import { describe, it, expect } from 'vitest'
import { travelFeeQuote } from '../shared/travel'
import { waystationOf } from '../shared/waystation'

describe('车费报价 travelFeeQuote', () => {
  it('返回目的地车费，钱够时 canAfford 为真', () => {
    const q = travelFeeQuote('xigu1', 100)
    expect(q).not.toBe(null)
    expect(q!.fee).toBe(30)
    expect(q!.canAfford).toBe(true)
    expect(q!.short).toBe(0)
  })

  it('钱不够时 canAfford 为假，short 是差额', () => {
    const q = travelFeeQuote('guji1', 25)!
    expect(q!.fee).toBe(60)
    expect(q!.canAfford).toBe(false)
    expect(q!.short).toBe(35)
  })

  it('免费的中心村恒可负担', () => {
    const q = travelFeeQuote('cun', 0)!
    expect(q!.fee).toBe(0)
    expect(q!.canAfford).toBe(true)
    expect(q!.short).toBe(0)
  })

  it('未知 id / 非数五铢返回 null 或安全退化', () => {
    expect(travelFeeQuote('nope', 100)).toBe(null)
    const q = travelFeeQuote('xigu1', NaN)!
    expect(q.canAfford).toBe(false)
    expect(q.short).toBe(30)
  })

  it('负五铢按 0 处理', () => {
    const q = travelFeeQuote('xigu1', -50)!
    expect(q.short).toBe(30)
    expect(q.canAfford).toBe(false)
  })
})
