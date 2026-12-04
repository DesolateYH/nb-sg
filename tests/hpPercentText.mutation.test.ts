import { describe, expect, it } from 'vitest'
import { hpPercentText } from '../client/ui/hudLayout'

describe('hpPercentText — 变异硬化（百分比四舍五入）', () => {
  it('2/3 血量读 67%（四舍五入），不向下截成 66%', () => {
    expect(hpPercentText(2, 3)).toBe('67%')
  })
})
