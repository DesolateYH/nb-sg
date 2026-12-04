import { describe, expect, it } from 'vitest'
import { SEGMENT_STEP, routeShareText, segmentCount, segmentOf, segmentText } from '../client/ui/mapScaleSegments'

// 变异硬化：每段步数规格（600）、总长与段长的下界 0 与小数、走过步数的 0 下界、
// 「已到终点」判定的边界、百分比取整的精确值。
describe('mapScaleSegments 变异硬化', () => {
  it('每段步数规格为 600', () => {
    expect(SEGMENT_STEP).toBe(600)
  })

  it('不足 1 步的小数路程也要算一段，段长小数按真实除法切分', () => {
    expect(segmentCount(0.5)).toBe(1)
    expect(segmentCount(1200, 0.5)).toBe(2400)
  })

  it('空路线的段数为 0，但起点单段路线按第 1 段计', () => {
    expect(segmentOf(0, 600)).toBe(1)
  })

  it('走过步数的下界是 0：0.5 步在段长 1 时仍在第 1 段', () => {
    expect(segmentOf(0.5, 10, 1)).toBe(1)
  })

  it('路程不足 1 步时尚未到终点，不误报「已到终点」', () => {
    expect(segmentText(0, 0.5)).toMatch(/^第 1\/1 段/)
  })

  it('总长恰为 1 步时仍照常给出百分比', () => {
    expect(routeShareText(0.5, 1)).toBe('已走 50%')
  })

  it('百分比按四舍五入取整，0.504 得 50%、0.506 得 51%', () => {
    expect(routeShareText(504, 1000)).toBe('已走 50%')
    expect(routeShareText(506, 1000)).toBe('已走 51%')
  })
})
