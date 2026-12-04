import { describe, it, expect } from 'vitest'
import { mapHeadlineText } from '../client/ui/mapScaleHeadline'

describe('mapHeadlineText 取整后为零的尺寸不得输出零尺寸行', () => {
  it('宽度 0.4 取整为 0 时整句为空串，而不是「全图 0 × 9600 步」', () => {
    expect(mapHeadlineText(0.4, 9600)).toBe('')
  })

  it('高度 0.4 取整为 0 时同样为空串', () => {
    expect(mapHeadlineText(9600, 0.4)).toBe('')
  })

  it('正常尺寸的既有输出不变', () => {
    expect(mapHeadlineText(9600, 9600)).toContain('全图 9600 × 9600 步')
  })
})
