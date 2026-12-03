import { describe, expect, it } from 'vitest'
import { WEEK_MS, weekOf } from '../shared/weeklyLedger'

describe('weekOf 按周归档五铢流水', () => {
  it('同一周内的时刻落在同一周号，跨周立刻换号', () => {
    expect(weekOf(0)).toBe(0)
    expect(weekOf(WEEK_MS - 1)).toBe(0)
    expect(weekOf(WEEK_MS)).toBe(1)
    expect(weekOf(3 * WEEK_MS + 5)).toBe(3)
  })

  it('非法时刻（负数、小数、非有限）返回 null，不伪造周号', () => {
    expect(weekOf(-1)).toBeNull()
    expect(weekOf(1.5)).toBeNull()
    expect(weekOf(NaN)).toBeNull()
    expect(weekOf(Infinity)).toBeNull()
    expect(weekOf('12' as unknown as number)).toBeNull()
  })
})
