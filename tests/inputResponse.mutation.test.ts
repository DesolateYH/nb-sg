import { describe, expect, it } from 'vitest'
import { inputFreshness, predictivePhase } from '../client/ui/inputResponse'

// 变异硬化：钉住 inputFreshness 的上限边界与 predictivePhase 的非有限提前量分支。
describe('inputResponse 变异硬化', () => {
  it('最大年龄为 0 时，年龄恰为 0 的输入仍新鲜（边界含等于）', () => {
    expect(inputFreshness(1000, 1000, 0)).toEqual({ ageMs: 0, fresh: true })
  })

  it('小于 1 的正最大年龄按真实比较，不被当成坏上限', () => {
    expect(inputFreshness(1000, 999.8, 0.5)).toEqual({ ageMs: expect.closeTo(0.2, 6), fresh: true })
  })

  it('非有限提前量退化为不提前，而不是把相位算成 NaN 或推满', () => {
    expect(predictivePhase(0.35, 0.35, NaN)).toBe(0)
    expect(predictivePhase(0.35, 0.35, Infinity)).toBe(0)
  })
})
