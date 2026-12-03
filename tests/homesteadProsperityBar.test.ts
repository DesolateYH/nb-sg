import { describe, expect, it } from 'vitest'
import { PROSPERITY_FULL, prosperityBar } from '../shared/homestead/prosperityBar'

describe('homesteadProsperityBar 繁荣度小条', () => {
  it('五格：没有繁荣度全空，达到满值全满', () => {
    expect(prosperityBar(0)).toBe('□□□□□')
    expect(prosperityBar(PROSPERITY_FULL)).toBe('■■■■■')
  })

  it('中间值按比例填格，超过满值仍只有五格', () => {
    expect(prosperityBar(PROSPERITY_FULL / 2)).toBe('■■■□□')
    expect(prosperityBar(PROSPERITY_FULL * 10)).toBe('■■■■■')
  })

  it('负数按零算，非有限值给空串', () => {
    expect(prosperityBar(-3)).toBe('□□□□□')
    expect(prosperityBar(Number.NaN)).toBe('')
    expect(prosperityBar(Number.POSITIVE_INFINITY)).toBe('')
  })
})
