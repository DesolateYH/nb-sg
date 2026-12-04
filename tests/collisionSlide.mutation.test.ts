import { describe, expect, it } from 'vitest'
import { slideMove } from '../shared/collisionSlide'

describe('轴分离滑动变异硬化：位移终点溢出', () => {
  it('终点 x 溢出为 Infinity 时退回起点，即使 y 分量有限', () => {
    const from = { x: Number.MAX_VALUE, y: 0 }
    const delta = { x: Number.MAX_VALUE, y: 0 }
    expect(slideMove(from, delta, () => false)).toEqual({ x: Number.MAX_VALUE, y: 0 })
  })
})
