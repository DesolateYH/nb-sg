import { describe, expect, it } from 'vitest'
import { routeShareText, segmentCount, segmentLeft, segmentOf, segmentText, segmentTickFractions } from '../client/ui/mapScaleSegments'

describe('segmentCount — 长路线按整段数切开', () => {
  it('不足整段的尾巴也单算一段（向上取整）', () => {
    expect(segmentCount(1000, 300)).toBe(4)
  })

  it('刚好整除时不多算', () => {
    expect(segmentCount(900, 300)).toBe(3)
  })

  it('路程为 0 或负数时为 0 段', () => {
    expect(segmentCount(0, 300)).toBe(0)
    expect(segmentCount(-50, 300)).toBe(0)
  })

  it('坏输入返回 0', () => {
    expect(segmentCount(NaN, 300)).toBe(0)
    expect(segmentCount(1000, 0)).toBe(0)
    expect(segmentCount(1000, Infinity)).toBe(0)
  })
})

describe('segmentOf — 当前走在第几段（从 1 起）', () => {
  it('起点在第 1 段，每走满一段进下一段', () => {
    expect(segmentOf(0, 1000, 300)).toBe(1)
    expect(segmentOf(300, 1000, 300)).toBe(2)
    expect(segmentOf(999, 1000, 300)).toBe(4)
  })

  it('走到终点仍停在最后一段，不越界', () => {
    expect(segmentOf(900, 900, 300)).toBe(3)
    expect(segmentOf(5000, 900, 300)).toBe(3)
  })

  it('坏输入或空路线返回 0', () => {
    expect(segmentOf(NaN, 1000, 300)).toBe(0)
    expect(segmentOf(0, 0, 300)).toBe(0)
  })
})

describe('segmentLeft — 本段还剩多少步', () => {
  it('从段首算到段末', () => {
    expect(segmentLeft(0, 1000, 300)).toBe(300)
    expect(segmentLeft(350, 1000, 300)).toBe(250)
  })

  it('末段的段末截在全程终点，不超过全程', () => {
    expect(segmentLeft(999, 1000, 300)).toBe(1)
    expect(segmentLeft(900, 900, 300)).toBe(0)
  })

  it('空路线或坏输入返回 0', () => {
    expect(segmentLeft(NaN, 1000, 300)).toBe(0)
    expect(segmentLeft(0, 0, 300)).toBe(0)
  })
})

describe('segmentText — 「第 2/4 段，本段还剩 250 步」', () => {
  it('写出当前段与总段数，以及本段剩余步数', () => {
    expect(segmentText(350, 1000, 300)).toBe('第 2/4 段，本段还剩 250 步')
  })

  it('走到终点时说已到终点', () => {
    expect(segmentText(900, 900, 300)).toBe('已到终点')
  })

  it('空路线或坏输入返回空串', () => {
    expect(segmentText(NaN, 1000, 300)).toBe('')
    expect(segmentText(0, 0, 300)).toBe('')
  })
})

describe('segmentTickFractions — 段与段之间的分隔位置（占全程的比例）', () => {
  it('1000 步按 300 步一段，分隔在 30%、60%、90%', () => {
    const f = segmentTickFractions(1000, 300)
    expect(f).toHaveLength(3)
    expect(f[0]).toBeCloseTo(0.3)
    expect(f[1]).toBeCloseTo(0.6)
    expect(f[2]).toBeCloseTo(0.9)
  })

  it('只有一段或空路线时没有分隔', () => {
    expect(segmentTickFractions(900, 1000)).toEqual([])
    expect(segmentTickFractions(0, 300)).toEqual([])
    expect(segmentTickFractions(NaN, 300)).toEqual([])
  })
})

describe('routeShareText — 全程已走百分之几', () => {
  it('按已走步数占全程的百分比取整', () => {
    expect(routeShareText(350, 1000)).toBe('已走 35%')
    expect(routeShareText(0, 1000)).toBe('已走 0%')
  })

  it('超过全程或到达终点都封顶在 100%', () => {
    expect(routeShareText(1000, 1000)).toBe('已走 100%')
    expect(routeShareText(5000, 1000)).toBe('已走 100%')
  })

  it('空路线或坏输入返回空串', () => {
    expect(routeShareText(NaN, 1000)).toBe('')
    expect(routeShareText(10, 0)).toBe('')
  })
})
