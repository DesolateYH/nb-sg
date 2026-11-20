import { describe, expect, it } from 'vitest'
import { expBarText } from '../client/ui/expBar'

describe('expBarText — 经验条读数', () => {
  it('给出当前/所需经验与百分比', () => {
    const t = expBarText(50, 100)
    expect(t.value).toBe('50 / 100')
    expect(t.percent).toBe('50%')
  })

  it('百分比夹在 0..100，坏读数归零', () => {
    expect(expBarText(150, 100).percent).toBe('100%')
    expect(expBarText(-5, 100).value).toBe('0 / 100')
    expect(expBarText(NaN, 100).percent).toBe('0%')
  })

  it('需为零 / 坏读数不产出 NaN', () => {
    expect(expBarText(10, 0).percent).toBe('0%')
    expect(expBarText(10, NaN).value).toBe('10 / 0')
  })
})
