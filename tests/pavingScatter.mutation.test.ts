import { describe, expect, it } from 'vitest'
import { pavingStones } from '../client/render/pavingScatter'

describe('pavingScatter 变异硬化：数量上界', () => {
  it('数量恰为 1000 是合法上界，撒满 1000 颗；1001 才是非法', () => {
    const constantRng = () => 0.5
    expect(pavingStones(1000, constantRng, 0, 0)).toHaveLength(1000)
    expect(pavingStones(1001, constantRng, 0, 0)).toHaveLength(0)
  })
})
