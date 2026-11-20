import { describe, it, expect, vi, afterEach } from 'vitest'
import { nearestLockable, type Lockable } from '../shared/combat'

/**
 * 性能：自动锁定在射程内有很多候选时，不该为每一个候选都开方。
 * 圆半径比较用平方距离即可（sqrt 单调），只在真正需要输出距离时才开方——
 * 而 nearestLockable 只返回 id，一次开方都不用。
 *
 * 测试用 spy 数「做了多少次开方」而不是测墙上时间（不稳定）。
 */
afterEach(() => vi.restoreAllMocks())

function cands(n: number): Lockable[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `m${i}`, x: 50 + i, y: 0, dead: false, r: 18,
  }))
}

describe('nearestLockable 平方距离早退', () => {
  it('50 个射程内候选：结果不变，但一次 Math.hypot 都不该调用', () => {
    const spy = vi.spyOn(Math, 'hypot')
    const list = cands(50)
    expect(nearestLockable(list, 0, 0, 18, 5000)).toBe('m0')
    expect(spy).toHaveBeenCalledTimes(0)
  })

  it('等距取先出现的那个，且不开方', () => {
    const spy = vi.spyOn(Math, 'hypot')
    const list: Lockable[] = [
      { id: 'a', x: 100, y: 0, dead: false, r: 1 },
      { id: 'b', x: -100, y: 0, dead: false, r: 1 },
      { id: 'c', x: 0, y: 100, dead: false, r: 1 },
    ]
    expect(nearestLockable(list, 0, 0, 0, 200)).toBe('a')
    expect(spy).toHaveBeenCalledTimes(0)
  })

  it('极小距离（平方下溢成 0）仍按真实距离挑最近的', () => {
    const list: Lockable[] = [
      { id: 'A', x: 2e-200, y: 0, dead: false, r: 0 },
      { id: 'B', x: 1e-200, y: 0, dead: false, r: 0 },
    ]
    expect(nearestLockable(list, 0, 0, 0, 1)).toBe('B')
  })

  it('仍按距离挑最近的（非排序顺序输入）', () => {
    const spy = vi.spyOn(Math, 'hypot')
    const list: Lockable[] = [
      { id: 'far', x: 300, y: 0, dead: false, r: 1 },
      { id: 'near', x: 20, y: 0, dead: false, r: 1 },
      { id: 'mid', x: 100, y: 0, dead: false, r: 1 },
    ]
    expect(nearestLockable(list, 0, 0, 0, 500)).toBe('near')
    expect(spy).toHaveBeenCalledTimes(0)
  })
})
