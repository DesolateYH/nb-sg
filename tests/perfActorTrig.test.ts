import { describe, it, expect, vi, afterEach } from 'vitest'
import { dirOf } from '../client/render/actorDir'
import { Y_SCALE } from '../client/render/project'

/**
 * 性能：dirOf 对每个角色每帧算两次 cos/sin —— 一次给 rx/ry，一次给 toward/side。
 * 同一个角度的三角值必然相同，算一次复用即可，每个角色每帧省两次三角调用。
 */
afterEach(() => vi.restoreAllMocks())

describe('dirOf 复用三角结果', () => {
  it('一次朝向换算只调用一次 cos 和一次 sin', () => {
    const cos = vi.spyOn(Math, 'cos')
    const sin = vi.spyOn(Math, 'sin')
    const d = dirOf(1.23)
    expect(cos).toHaveBeenCalledTimes(1)
    expect(sin).toHaveBeenCalledTimes(1)
    const c = Math.cos(1.23)
    const s = Math.sin(1.23)
    expect(d.toward).toBe(s)
    expect(d.side).toBe(c)
    expect(d.dx).toBeCloseTo(c / Math.hypot(c, s * Y_SCALE), 10)
  })

  it('非有限朝向归一成 0，仍只各调用一次', () => {
    const cos = vi.spyOn(Math, 'cos')
    const sin = vi.spyOn(Math, 'sin')
    dirOf(NaN)
    expect(cos).toHaveBeenCalledTimes(1)
    expect(sin).toHaveBeenCalledTimes(1)
  })
})
