import { describe, expect, it } from 'vitest'
import { labelUnits } from '../client/ui/hudLabelFit'

describe('labelUnits — 变异硬化（宽字符区间的两端都闭合）', () => {
  it('宽字符区间的下端码点（U+2E80）本身算 2 个单位', () => {
    expect(labelUnits('⺀')).toBe(2)
  })

  it('宽字符区间的上端码点（U+A4CF）本身也算 2 个单位', () => {
    expect(labelUnits('꓏')).toBe(2)
  })
})
