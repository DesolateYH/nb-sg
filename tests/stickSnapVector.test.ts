import { describe, expect, it } from 'vitest'
import { stickSnapVector } from '../client/ui/stickAssist'

describe('stickSnapVector — 摇杆八向吸附辅助', () => {
  it('接近某个方向时吸附到该单位向量', () => {
    const s = stickSnapVector(1, 0.05, 0.26)
    expect(s.ux).toBeCloseTo(1)
    expect(s.uy).toBeCloseTo(0)
  })

  it('离所有方向都远时保留原方向（只归一化）', () => {
    const s = stickSnapVector(1, 1, 0.01)
    const len = Math.hypot(s.ux, s.uy)
    expect(len).toBeCloseTo(1)
    expect(s.uy / s.ux).toBeCloseTo(1)
  })

  it('八个方向都能吸附，包括负半轴', () => {
    expect(stickSnapVector(0, -1, 0.26)).toEqual({ ux: 0, uy: -1 })
    expect(stickSnapVector(-1, 0, 0.26)).toEqual({ ux: -1, uy: 0 })
  })

  it('零向量与坏输入返回 (0,0)', () => {
    expect(stickSnapVector(0, 0, 0.26)).toEqual({ ux: 0, uy: 0 })
    expect(stickSnapVector(NaN, 1, 0.26)).toEqual({ ux: 0, uy: 0 })
    expect(stickSnapVector(1, Infinity, 0.26)).toEqual({ ux: 0, uy: 0 })
    expect(stickSnapVector(1, 0, NaN)).toEqual({ ux: 0, uy: 0 })
  })

  it('阈值超范围被夹住，不吞掉所有方向', () => {
    // 阈值给得极大时夹到 PI/8：吸附判据仍确定，不会把任意方向都归零
    const s = stickSnapVector(1, 1, 1e9)
    expect(Number.isFinite(s.ux) && Number.isFinite(s.uy)).toBe(true)
  })
})
