import { describe, expect, it } from 'vitest'
import { buyBlockReason } from '../client/ui/disabledReason'

/** 菜单按钮「为什么现在点不了」的纯数据：空串 = 可以点，非空 = 禁用原因。 */
describe('buyBlockReason（货郎「买 N 个」）', () => {
  it('五铢够付 N 个时可以点，返回空串', () => {
    expect(buyBlockReason(90, 90, 1)).toBe('')
    expect(buyBlockReason(450, 90, 5)).toBe('')
  })

  it('五铢不够时点名要多少、你有多少', () => {
    expect(buyBlockReason(89, 90, 1)).toBe('五铢不够（买 1 个要 90，你有 89）')
    expect(buyBlockReason(449, 90, 5)).toBe('五铢不够（买 5 个要 450，你有 449）')
  })

  it('读数不对时给一句统一原因，不产出 NaN 或 Infinity 文案', () => {
    const bad = '价钱读数不对，先别买'
    expect(buyBlockReason(NaN, 90, 1)).toBe(bad)
    expect(buyBlockReason(90, Infinity, 1)).toBe(bad)
    expect(buyBlockReason(90, -1, 1)).toBe(bad)
    expect(buyBlockReason(90, 90, 0)).toBe(bad)
    // 相乘溢出成 Infinity 也要归到读数不对，而不是说「要 Infinity」
    expect(buyBlockReason(Number.MAX_VALUE, Number.MAX_VALUE, 2)).toBe(bad)
  })
})
