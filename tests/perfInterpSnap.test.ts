import { describe, it, expect, vi, afterEach } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

interface E { id: string; x: number; y: number }

/**
 * 性能：sample() 对每个实体都开方算两帧间位移，只为与 SNAP_PX=240 比大小。
 * 只要任一轴已经 >= 240，欧氏距离必然 >= 240，直接算「瞬移」而不必开方。
 * 用 spy 数 Math.hypot 调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

describe('Interpolator.sample 瞬移判定的轴早退', () => {
  it('实体两帧之间横移 500px：一次开方都不该做，直接吸附新位置', () => {
    const interp = new Interpolator<E>()
    interp.push(0, [{ id: 'a', x: 0, y: 0 }])
    interp.push(100, [{ id: 'a', x: 500, y: 0 }])
    const spy = vi.spyOn(Math, 'hypot')
    const out = interp.sample(50)
    expect(spy).not.toHaveBeenCalled()
    expect(out[0]!.x).toBe(500)
  })

  it('位移在轴早退之外时仍开方并给出正确插值（边界逐位不变）', () => {
    const interp = new Interpolator<E>()
    interp.push(0, [{ id: 'a', x: 0, y: 0 }])
    interp.push(100, [{ id: 'a', x: 100, y: 100 }])
    const spy = vi.spyOn(Math, 'hypot')
    const out = interp.sample(50)
    expect(spy).toHaveBeenCalledTimes(1)
    expect(out[0]!.x).toBeCloseTo(50, 5)
    expect(out[0]!.y).toBeCloseTo(50, 5)
  })

  it('正好压在 SNAP_PX=240 的轴上仍判瞬移（>= 边界不丢）', () => {
    const interp = new Interpolator<E>()
    interp.push(0, [{ id: 'a', x: 0, y: 0 }])
    interp.push(100, [{ id: 'a', x: 240, y: 0 }])
    expect(interp.sample(50)[0]!.x).toBe(240)
  })
})
