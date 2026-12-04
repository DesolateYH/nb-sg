import { describe, expect, it } from 'vitest'
import { rateDeviationPct, rateVerdict, safeDiv } from '../shared/connectionRate'

describe('连接速率报表变异硬化：边界与守卫', () => {
  it('负分母不做除法，返回回退值', () => {
    expect(safeDiv(4, -2, 99)).toBe(99)
  })

  it('标称值为负视为坏数据，偏差返回 null', () => {
    expect(rateDeviationPct(5, -10)).toBeNull()
  })

  it('偏差恰好等于容差时仍算达标', () => {
    expect(rateVerdict(11, 10, 10)).toBe('达标')
  })

  it('容差为 0 时按 0 判定，不回落到默认 10%', () => {
    expect(rateVerdict(10.5, 10, 0)).toBe('偏高')
  })

  it('负容差视为非法，回落到默认 10%', () => {
    expect(rateVerdict(10, 10, -5)).toBe('达标')
  })
})
