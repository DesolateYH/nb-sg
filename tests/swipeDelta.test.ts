import { describe, expect, it } from 'vitest'
import { swipeDelta } from '../client/ui/swipe'

describe('swipeDelta — 触屏滑动手势', () => {
  it('从起点到终点给出方向位移，判定为一次滑动', () => {
    const s = swipeDelta({ x: 100, y: 100 }, { x: 160, y: 100 }, 200)
    expect(s).not.toBeNull()
    expect(s!.dx).toBe(60)
    expect(s!.dy).toBe(0)
  })

  it('位移太短不算滑动（防误触）', () => {
    expect(swipeDelta({ x: 100, y: 100 }, { x: 102, y: 101 }, 200)).toBeNull()
  })

  it('耗时太长不算滑动（是长按慢移，不是甩动）', () => {
    expect(swipeDelta({ x: 100, y: 100 }, { x: 200, y: 100 }, 2000)).toBeNull()
  })

  it('坏坐标返回 null', () => {
    expect(swipeDelta({ x: NaN, y: 100 }, { x: 200, y: 100 }, 200)).toBeNull()
    expect(swipeDelta({ x: 0, y: 0 }, { x: Infinity, y: 0 }, 200)).toBeNull()
    expect(swipeDelta({ x: 0, y: 0 }, { x: 100, y: 0 }, NaN)).toBeNull()
  })
})
