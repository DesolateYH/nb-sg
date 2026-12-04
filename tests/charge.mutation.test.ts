import { describe, expect, it } from 'vitest'
import { chargeStep } from '../client/render/charge'

describe('charge 变异硬化：坏 dt 不推进蓄气', () => {
  it('负的 dt 当本帧不推进（施法中与收回都不动）', () => {
    expect(chargeStep(0.4, true, 0, -10)).toBe(0.4)
    expect(chargeStep(0.8, false, 0, -10)).toBe(0.8)
  })

  it('Infinity 的 dt 不会一帧吸附到目标', () => {
    expect(chargeStep(0.4, true, 0, Infinity)).toBe(0.4)
    expect(chargeStep(0.8, false, 0, Infinity)).toBe(0.8)
  })
})
