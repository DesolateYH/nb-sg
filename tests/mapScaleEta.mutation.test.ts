import { describe, expect, it } from 'vitest'
import { etaLongText } from '../client/ui/mapScaleEta'

// 变异硬化：距离下界含 0、小数距离向上取整、分钟数按 60 秒整除（不是 59）。
describe('mapScaleEta 变异硬化', () => {
  it('距离为 0 是合法读数，报「约 0 秒」而不是空串', () => {
    expect(etaLongText(0, 10)).toBe('约 0 秒')
  })

  it('不足 1 秒的小数耗时向上取整为 1 秒', () => {
    expect(etaLongText(0.5, 1)).toBe('约 1 秒')
  })

  it('分钟数按整 60 秒切分：118 秒是 1 分 58 秒，不是 2 分', () => {
    expect(etaLongText(118, 1)).toBe('约 1 分 58 秒')
  })
})
