import { describe, it, expect } from 'vitest'
import { mapHeadlineText } from '../client/ui/mapScaleHeadline'

describe('mapHeadlineText 尺寸按四舍五入取整（不是向下截断）', () => {
  it('宽度 0.6 四舍五入为 1，不会因向下取整被整句清空', () => {
    expect(mapHeadlineText(0.6, 9600)).toContain('全图 1 × 9600 步')
  })
})
