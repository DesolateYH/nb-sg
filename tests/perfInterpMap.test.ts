import { describe, it, expect, vi, afterEach } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

interface E { id: string; x: number; y: number }

/**
 * 性能：sample() 为 olderById 先 `items.map()` 出一对对 [id,e] 再喂给 Map，
 * 每渲染帧都白造一条中间数组（帧缓冲里的实体数 = 该数组长度）。
 * 直接 for..of 填 Map 结果逐位相同，却少一次数组分配。
 * 用 spy 数 Array.prototype.map 的调用次数，不测墙上时间。
 */
afterEach(() => vi.restoreAllMocks())

describe('Interpolator.sample 不造 olderById 中间数组', () => {
  it('两帧之间取样时只有结果那一次 map，没有 olderById 那一次', () => {
    const interp = new Interpolator<E>()
    interp.push(0, [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 0, y: 0 }])
    interp.push(100, [{ id: 'a', x: 50, y: 0 }, { id: 'b', x: 50, y: 0 }])
    const orig = Array.prototype.map
    let maps = 0
    vi.spyOn(Array.prototype, 'map').mockImplementation(function (this: unknown, ...args: unknown[]) {
      maps++
      return (orig as (...a: unknown[]) => unknown).apply(this, args)
    } as typeof Array.prototype.map)
    const out = interp.sample(50)
    const count = maps // 先取数，后面 expect 的内部实现可能也用数组方法
    expect(count).toBe(1) // 旧代码：older.items.map + newer.items.map = 2
    expect(out).toHaveLength(2)
    expect(out[0].x).toBeCloseTo(25, 5)
    expect(out[1].x).toBeCloseTo(25, 5)
  })

  it('新实体没有历史时仍正常拷贝，Map 为空也不影响', () => {
    const interp = new Interpolator<E>()
    interp.push(0, [{ id: 'a', x: 0, y: 0 }])
    interp.push(100, [{ id: 'a', x: 50, y: 0 }, { id: 'b', x: 60, y: 0 }])
    const out = interp.sample(50)
    expect(out).toHaveLength(2)
    expect(out[0].x).toBeCloseTo(25, 5)
    expect(out[1]!.x).toBe(60)
  })
})
