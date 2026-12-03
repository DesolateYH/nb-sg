import { describe, expect, it } from 'vitest'
import { mapHeadlineText } from '../client/ui/mapScaleHeadline'

describe('mapHeadlineText — 全图规模总述', () => {
  it('默认取 9600 见方与剑侍步速，合成「全图 W × H 步」加横穿时间', () => {
    expect(mapHeadlineText()).toBe('全图 9600 × 9600 步，横穿全图约 44 秒')
  })

  it('可以传入别的尺寸与步速，按传入值算', () => {
    expect(mapHeadlineText(4800, 9600, 220)).toBe('全图 4800 × 9600 步，横穿全图约 22 秒')
  })

  it('步速坏时只报尺寸，不拼横穿时间', () => {
    expect(mapHeadlineText(9600, 9600, 0)).toBe('全图 9600 × 9600 步')
    expect(mapHeadlineText(9600, 9600, NaN)).toBe('全图 9600 × 9600 步')
  })

  it('尺寸为零、负或非有限时整句返回空串', () => {
    expect(mapHeadlineText(0, 9600)).toBe('')
    expect(mapHeadlineText(9600, -1)).toBe('')
    expect(mapHeadlineText(NaN, 9600)).toBe('')
    expect(mapHeadlineText(9600, Infinity)).toBe('')
  })
})
