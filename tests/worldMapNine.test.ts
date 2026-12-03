import { describe, expect, it } from 'vitest'
import { ninePart, ninePartText } from '../client/ui/worldMapNine'
import { MAP_H, MAP_W } from '../shared/constants'

describe('ninePart — 全图九宫方位', () => {
  it('四角与正中各落在对应的一宫', () => {
    expect(ninePart(0, 0)).toBe('西北')
    expect(ninePart(MAP_W - 1, 0)).toBe('东北')
    expect(ninePart(0, MAP_H - 1)).toBe('西南')
    expect(ninePart(MAP_W - 1, MAP_H - 1)).toBe('东南')
    expect(ninePart(MAP_W / 2, MAP_H / 2)).toBe('中部')
  })

  it('边上的中间宫取北、南、西、东', () => {
    expect(ninePart(MAP_W / 2, 0)).toBe('北')
    expect(ninePart(MAP_W / 2, MAP_H - 1)).toBe('南')
    expect(ninePart(0, MAP_H / 2)).toBe('西')
    expect(ninePart(MAP_W - 1, MAP_H / 2)).toBe('东')
  })

  it('非边界处的坐标也按三等分归宫', () => {
    expect(ninePart(1000, 1000)).toBe('西北')
  })

  it('非有限坐标返回空串', () => {
    expect(ninePart(NaN, 0)).toBe('')
    expect(ninePart(0, Infinity)).toBe('')
  })
})

describe('ninePartText — 「位于全图西北部」', () => {
  it('写出所在宫的方位', () => {
    expect(ninePartText(1000, 1000)).toBe('位于全图西北部')
  })

  it('正中一宫不说成「中部部」', () => {
    expect(ninePartText(MAP_W / 2, MAP_H / 2)).toBe('位于全图中部')
  })

  it('坏坐标返回空串', () => {
    expect(ninePartText(NaN, 0)).toBe('')
  })
})
