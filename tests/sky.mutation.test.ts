import { describe, expect, it } from 'vitest'
import { dayPhase } from '../client/render/sky'

describe('sky 变异硬化：昼夜段边界归后一段', () => {
  it('每段的起点时刻归入后一段（半开区间 [起点, 下一段)）', () => {
    expect(dayPhase(0.4199)).toBe('白昼')
    expect(dayPhase(0.42)).toBe('黄昏')
    expect(dayPhase(0.6)).toBe('夜')
    expect(dayPhase(0.9)).toBe('拂晓')
  })
})
