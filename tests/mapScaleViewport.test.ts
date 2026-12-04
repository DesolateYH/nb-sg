import { describe, expect, it } from 'vitest'
import { MAP_W, VIEW_W } from '../shared/constants'
import { viewportShare, viewportShareText } from '../client/ui/mapScaleViewport'

describe('viewportShare — 视口宽占全图宽的比例', () => {
  it('默认取 VIEW_W 与 MAP_W 相除', () => {
    expect(viewportShare()).toBeCloseTo(VIEW_W / MAP_W, 10)
  })

  it('视口不小于全图时夹到 1，零与坏输入为 0', () => {
    expect(viewportShare(MAP_W * 2, MAP_W)).toBe(1)
    expect(viewportShare(0, MAP_W)).toBe(0)
    expect(viewportShare(NaN, MAP_W)).toBe(0)
    expect(viewportShare(VIEW_W, 0)).toBe(0)
    expect(viewportShare(VIEW_W, -1)).toBe(0)
    expect(viewportShare(VIEW_W, Infinity)).toBe(0)
  })
})

describe('viewportShareText — 「画面约占全图宽的 Y%」', () => {
  it('默认读数：1280 / 9600 约 13.3%，且不再用「视口」这个词', () => {
    expect(viewportShareText()).toBe('画面约占全图宽的 13.3%')
    expect(viewportShareText()).not.toContain('视口')
  })

  it('整图画面为 100.0%，超出也夹到 100.0%', () => {
    expect(viewportShareText(MAP_W, MAP_W)).toBe('画面约占全图宽的 100.0%')
    expect(viewportShareText(MAP_W * 3, MAP_W)).toBe('画面约占全图宽的 100.0%')
  })

  it('坏输入返回空串，不画出 NaN%', () => {
    expect(viewportShareText(NaN, MAP_W)).toBe('')
    expect(viewportShareText(VIEW_W, 0)).toBe('')
    expect(viewportShareText(VIEW_W, -5)).toBe('')
    expect(viewportShareText(VIEW_W, Infinity)).toBe('')
  })
})
