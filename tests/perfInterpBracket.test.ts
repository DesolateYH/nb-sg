import { describe, it, expect } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

/**
 * 性能：sample() 为找 renderTimeMs 落在哪两帧之间，每次都从第 0 帧线性往后扫。
 * 缓冲 40 帧，渲染时刻几乎总在最新一端，于是每帧都在做 ~78 次无用的索引读取。
 * 帧时间单调递增，从最新端反向扫会早退，结果完全相同。
 *
 * 用 Proxy 数 frames 的「数字下标读取次数」，不测墙上时间。
 */
interface E { id: string; x: number; y: number }

describe('Interpolator 反向括号定位', () => {
  it('时刻贴近最新帧时，只读取极少的帧下标就定位到括号', () => {
    const interp = new Interpolator<E>()
    for (let i = 0; i < 40; i++) interp.push(i * 50, [{ id: 'a', x: i * 10, y: 0 }])
    const frames = (interp as unknown as { frames: unknown[] }).frames
    let reads = 0
    const proxy = new Proxy(frames, {
      get(t, p) {
        if (typeof p === 'string' && /^\d+$/.test(p)) reads++
        return (t as unknown as Record<string | symbol, unknown>)[p]
      },
    })
    ;(interp as unknown as { frames: unknown }).frames = proxy

    const out = interp.sample(1930)
    // 旧版从最旧端扫要读 82 次；反向早退后只有个位数
    expect(reads).toBeLessThanOrEqual(10)
    expect(out).toHaveLength(1)
    // 1930 落在 [1900,1950] 之间，t=0.6 → x=38*10 + 6 = 386
    expect(out[0].x).toBeCloseTo(386, 5)
  })

  it('帧时间非单调时退回旧的从前往后扫，取样结果不变', () => {
    const interp = new Interpolator<E>()
    interp.push(0, [{ id: 'a', x: 0, y: 0 }])
    interp.push(100, [{ id: 'a', x: 100, y: 0 }])
    // push 只校验有限性，允许这种乱序时刻
    interp.push(50, [{ id: 'a', x: 200, y: 0 }])
    interp.push(200, [{ id: 'a', x: 300, y: 0 }])
    expect(interp.sample(75)[0].x).toBe(75)
  })

  it('反向扫描不改变边界行为：早于最旧取最旧、NaN 取最新', () => {
    const interp = new Interpolator<E>()
    for (let i = 0; i < 5; i++) interp.push(i * 50, [{ id: 'a', x: i, y: 0 }])
    expect(interp.sample(-100)[0].x).toBe(0)
    expect(interp.sample(9999)[0].x).toBe(4)
    expect(interp.sample(NaN)[0].x).toBe(4)
    expect(interp.sample(125)[0].x).toBeCloseTo(2.5, 5)
  })
})
