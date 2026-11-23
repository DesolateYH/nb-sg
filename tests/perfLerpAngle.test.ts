import { describe, it, expect, vi, afterEach } from 'vitest'
import { lerpAngle } from '../client/net/motionSmooth'

afterEach(() => vi.restoreAllMocks())

describe('lerpAngle 相同朝向早退', () => {
  it('from===to 时不调用任何三角函数，结果与旧公式相同', () => {
    const sin = vi.spyOn(Math, 'sin')
    const atan = vi.spyOn(Math, 'atan2')
    const cos = vi.spyOn(Math, 'cos')
    const got = lerpAngle(1.23, 1.23, 0.5)
    expect(sin).not.toHaveBeenCalled()
    expect(atan).not.toHaveBeenCalled()
    expect(cos).not.toHaveBeenCalled()
    expect(got).toBe(1.23)
  })

  it('不同朝向仍正常插值', () => {
    const got = lerpAngle(0, Math.PI / 2, 0.5)
    expect(got).toBeCloseTo(Math.PI / 4, 10)
  })

  it('非法输入仍按原守门退化', () => {
    expect(lerpAngle(NaN, 1, 0.5)).toBe(1)
    expect(lerpAngle(1, NaN, 0.5)).toBe(1)
    expect(lerpAngle(1, 2, NaN)).toBe(1)
  })
})
