import { describe, expect, it } from 'vitest'
import { minimapSteps, worldToMinimapPx } from '../client/ui/minimapDistance'

// 变异硬化：小地图宽的非有限守卫（Infinity 是坏宽）、小于 1 像素的合法宽度按真实比例换算。
describe('minimapDistance 变异硬化', () => {
  it('小地图宽为无穷大是坏输入，距离为 null 而不是 0', () => {
    expect(minimapSteps(10, 0, Infinity)).toBeNull()
  })

  it('小于 1 像素的小地图宽仍按真实比例换算步数', () => {
    expect(minimapSteps(1, 0, 0.5)).toBeCloseTo(19200, 6)
  })

  it('小于 1 像素的小地图宽下，世界位移的像素换算仍按真实比例', () => {
    const r = worldToMinimapPx(9600, 0, 0.5)
    expect(r).not.toBeNull()
    expect(r!.dx).toBeCloseTo(0.5, 9)
    expect(r!.dy).toBe(0)
  })
})
