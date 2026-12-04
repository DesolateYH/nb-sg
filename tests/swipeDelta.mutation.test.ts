import { describe, expect, it } from 'vitest'
import { swipeDelta } from '../client/ui/swipe'

/** 变异硬化：抓住时长上界的等号、负时长、位移阈值的等号与数值本身。 */
describe('swipeDelta 变异硬化', () => {
  const from = { x: 0, y: 0 }

  it('耗时恰为 800ms 仍算甩动，超过 800ms 不算', () => {
    expect(swipeDelta(from, { x: 100, y: 0 }, 800)).not.toBeNull()
    expect(swipeDelta(from, { x: 100, y: 0 }, 800.5)).toBeNull()
  })

  it('负耗时视为坏读数，返回 null', () => {
    expect(swipeDelta(from, { x: 100, y: 0 }, -1)).toBeNull()
  })

  it('耗时恰为 0 仍是合法读数（瞬间完成的滑动）', () => {
    expect(swipeDelta(from, { x: 100, y: 0 }, 0)).toEqual({ dx: 100, dy: 0 })
  })

  it('起点或终点缺失时返回 null，不抛错', () => {
    expect(swipeDelta(null as unknown as { x: number; y: number }, { x: 100, y: 0 }, 100)).toBeNull()
    expect(swipeDelta(from, undefined as unknown as { x: number; y: number }, 100)).toBeNull()
  })

  it('位移溢出成 Infinity 时返回 null，不产出非有限的位移', () => {
    expect(swipeDelta({ x: -1e308, y: 0 }, { x: 1e308, y: 0 }, 100)).toBeNull()
  })

  it('位移恰为 20px 仍算滑动，略短于 20px 不算', () => {
    expect(swipeDelta(from, { x: 20, y: 0 }, 100)).toEqual({ dx: 20, dy: 0 })
    expect(swipeDelta(from, { x: 19.5, y: 0 }, 100)).toBeNull()
  })
})
