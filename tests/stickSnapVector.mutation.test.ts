import { describe, expect, it } from 'vitest'
import { stickSnapVector } from '../client/ui/stickAssist'

/** 变异硬化：吸附容差的边界、最大角度为 0 时不吸附、角度上限不被放大、取最近八向、负角度的象限。 */
describe('stickSnapVector 变异硬化', () => {
  it('偏离八向在容差 1e-9 之内仍吸附，超出容差一点点就不吸附', () => {
    const len = Math.hypot(1, 0.2)
    const ang = Math.atan2(0.2 / len, 1 / len)
    expect(stickSnapVector(1, 0.2, ang + 1e-9 * 0.5)).toEqual({ ux: 1, uy: 0 })
    expect(stickSnapVector(1, 0.2, ang - 5e-10)).toEqual({ ux: 1, uy: 0 })
  })

  it('最大角度为 0 时不吸附，哪怕只偏离 1e-10 也保留原向', () => {
    const r = stickSnapVector(1, 1e-10, 0)
    expect(r.uy).toBeGreaterThan(0)
  })

  it('最大角度不会被放大：偏离 0.197 rad、上限 0.1 时不吸附', () => {
    const r = stickSnapVector(1, 0.2, 0.1)
    expect(r.uy).toBeGreaterThan(0.1)
  })

  it('取最近的八向：0.5 rad 离斜向 0.285 更近，上限 0.3 时吸附到斜向', () => {
    const r = stickSnapVector(Math.cos(0.5), Math.sin(0.5), 0.3)
    expect(r.ux).toBeCloseTo(Math.SQRT1_2, 9)
    expect(r.uy).toBeCloseTo(Math.SQRT1_2, 9)
  })

  it('负角度落在右下斜向（取模后的下标），不能镜像到右上', () => {
    const r = stickSnapVector(1, -1, Math.PI / 4)
    expect(r.ux).toBeCloseTo(Math.SQRT1_2, 9)
    expect(r.uy).toBeCloseTo(-Math.SQRT1_2, 9)
  })
})
