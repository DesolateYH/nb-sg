import { describe, it, expect, vi, afterEach } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

interface E { id: string; x: number; y: number }

/**
 * 性能：sample() 每渲染帧都为「较旧那一帧」重建一张 id 索引 Map，
 * 而帧一旦 push 进缓冲就不再变化，同一帧在连续多次取样里反复被重建。
 * 索引按帧缓存（WeakMap）之后，每帧至多建一次；这里用计数断言证明：
 * 第二次取样落在同一括号里时，不应再有任何 Map.set。
 */
afterEach(() => vi.restoreAllMocks())

function build(): Interpolator<E> {
  const interp = new Interpolator<E>()
  interp.push(0, [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 0, y: 0 }])
  interp.push(100, [{ id: 'a', x: 50, y: 0 }, { id: 'b', x: 50, y: 0 }])
  return interp
}

describe('Interpolator.sample 同一旧帧的 id 索引只建一次', () => {
  it('同一括号内第二次取样不再向索引 Map 写入', () => {
    const interp = build()
    interp.sample(25) // 第一次：为旧帧建索引，允许写入
    const setSpy = vi.spyOn(Map.prototype, 'set')
    const out = interp.sample(60) // 同一括号 [0,100]
    const writes = setSpy.mock.calls.length
    expect(writes).toBe(0) // 旧代码每次都为旧帧重写 2 次
    expect(out).toHaveLength(2)
    expect(out[0].x).toBeCloseTo(30, 5)
  })

  it('缓存命中与冷缓存的取样结果逐项相同', () => {
    const warm = build()
    warm.sample(10)
    warm.sample(40)
    for (const t of [0, 10, 40, 50, 75, 100, 150]) {
      const cold = build()
      expect(warm.sample(t)).toEqual(cold.sample(t))
    }
  })

  it('clear 之后旧索引不会被误用', () => {
    const interp = build()
    interp.sample(50)
    interp.clear()
    interp.push(200, [{ id: 'a', x: 500, y: 0 }])
    interp.push(300, [{ id: 'a', x: 600, y: 0 }, { id: 'c', x: 7, y: 0 }])
    const out = interp.sample(250)
    expect(out.find((e) => e.id === 'a')!.x).toBeCloseTo(550, 5)
    expect(out.find((e) => e.id === 'c')!.x).toBe(7)
  })
})
