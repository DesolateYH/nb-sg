import { describe, expect, it } from 'vitest'
import { expBarText } from '../client/ui/expBar'

describe('expBarText — 变异硬化（取整口径）', () => {
  it('百分比四舍五入而不是向下取整：2/3 读 67%，不读 66%', () => {
    expect(expBarText(2, 3).percent).toBe('67%')
  })

  it('小数经验向下取整后再显示：50.7 / 100 读 50 / 100', () => {
    expect(expBarText(50.7, 100).value).toBe('50 / 100')
  })
})
