import { describe, expect, it } from 'vitest'
import type { Rect } from '../client/ui/hudLayout'
import { minimapAoiRingPx } from '../client/ui/minimapAoiRing'

// 变异硬化：小地图高的非有限守卫、小于 1 像素的宽高与半径按真实比例计、封顶取最小边的一半（不是最大边）。
describe('minimapAoiRing 变异硬化', () => {
  it('小地图高为非有限值时圈半径为 0，不能被守卫绕过后漏出 NaN', () => {
    expect(minimapAoiRingPx({ w: 100, h: NaN } as Rect, 1000)).toBe(0)
  })

  it('小地图高小于 1 像素时仍按真实值封顶（内切圆半径 0.25）', () => {
    expect(minimapAoiRingPx({ w: 9600, h: 0.5 } as Rect, 1000)).toBeCloseTo(0.25, 9)
  })

  it('小地图宽小于 1 像素时圈半径按真实比例计', () => {
    expect(minimapAoiRingPx({ w: 0.5, h: 100 } as Rect, 1000)).toBeCloseTo((1000 * 0.5) / 9600, 9)
  })

  it('圈半径小于 1 时按真实比例计，不被抬到 0', () => {
    expect(minimapAoiRingPx({ w: 9600, h: 100 } as Rect, 0.5)).toBeCloseTo(0.5, 9)
  })

  it('封顶取宽高中较小的一边的一半，不取较大的一边', () => {
    expect(minimapAoiRingPx({ w: 9600, h: 10 } as Rect, 100000)).toBe(5)
  })
})
