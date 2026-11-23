import { describe, it, expect, vi, afterEach } from 'vitest'
import { Interpolator } from '../client/net/Interpolator'

interface E { id: string; x: number; y: number }

/**
 * 性能：push 对每帧快照先 filter 再 map 走两趟并造中间数组；
 * 一趟 for 循环同时做有限性守门与浅拷，结果逐位不变。
 */
afterEach(() => vi.restoreAllMocks())

describe('Interpolator.push 单趟清理与拷贝', () => {
  it('入队时不触发 filter/map，缓冲内容与旧实现一致', () => {
    const interp = new Interpolator<E>()
    const filter = vi.spyOn(Array.prototype, 'filter')
    const map = vi.spyOn(Array.prototype, 'map')
    interp.push(0, [
      { id: 'a', x: 1, y: 2 },
      { id: 'bad', x: NaN, y: 0 },
      { id: null as unknown as string, x: 0, y: 0 },
      { id: 'b', x: 3, y: 4 },
    ])
    expect(filter).not.toHaveBeenCalled()
    expect(map).not.toHaveBeenCalled()
    const items = (interp as unknown as { frames: { items: E[] }[] }).frames[0]!.items
    // 空/非字符串 id 的实体会被守门剔除（AQ 的实体 id 守门）：只留 a 与 b。
    expect(items.map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('对外拷贝仍然隔离：改入参数组不会影响缓冲', () => {
    const interp = new Interpolator<E>()
    const src = [{ id: 'a', x: 1, y: 2 }]
    interp.push(0, src)
    src[0]!.x = 999
    expect(interp.sample(0)[0]!.x).toBe(1)
  })
})
