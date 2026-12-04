import { describe, expect, it } from 'vitest'
import { staggerIntensity } from '../client/render/hitReaction'

describe('hitReaction 变异硬化：只有 elapsed 非有限时也不产生强度', () => {
  it('elapsed 为 NaN、时长有限时强度为 0，不把 NaN 流进绘制', () => {
    expect(staggerIntensity(NaN, 1)).toBe(0)
    expect(staggerIntensity(NaN, 0.4)).toBe(0)
  })
})
