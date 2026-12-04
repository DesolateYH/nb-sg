import { describe, expect, it } from 'vitest'
import { clamp01, tweenValue } from '../client/ui/motion'

// 变异硬化：进度夹取的上界 1（超出即夹到 1）、补间端点非有限时退化为 0（两端都要查）、
// 时长小于 1 毫秒的正时长仍按真实比例推进，而不是直接落到终点。
describe('motion 变异硬化', () => {
  it('进度超过 1 时夹到 1', () => {
    expect(clamp01(1.5)).toBe(1)
  })

  it('补间任一端点非有限时结果为 0，不能把另一端值画出来', () => {
    expect(tweenValue(NaN, 5, 0, 0)).toBe(0)
    expect(tweenValue(3, NaN, 100, 200)).toBe(0)
  })

  it('时长小于 1 毫秒的正时长仍按真实比例推进', () => {
    const linear = (t: number): number => t
    expect(tweenValue(0, 10, 0.25, 0.5, linear)).toBe(5)
  })
})
