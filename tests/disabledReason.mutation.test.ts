import { describe, expect, it } from 'vitest'
import { buyBlockReason } from '../client/ui/disabledReason'

describe('buyBlockReason — 变异硬化（价格与数量边界）', () => {
  it('免费物品（单价 0）在五铢为 0 时仍可以点，不被当成坏读数', () => {
    expect(buyBlockReason(0, 0, 1)).toBe('')
  })

  it('单价为负的读数判为坏读数，不论五铢多少', () => {
    expect(buyBlockReason(1000, -1, 1)).toBe('价钱读数不对，先别买')
  })
})
