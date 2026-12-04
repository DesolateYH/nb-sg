import { describe, expect, it } from 'vitest'
import { MAP_W } from '../shared/constants'
import { viewportShare, viewportShareText } from '../client/ui/mapScaleViewport'

// 变异硬化：视口宽或全图宽为 0 时的零守卫（数值与文案两条路径），
// 以及小于 1 像素的合法宽度不能被下界 <=1 抬成 0；视口宽大于全图宽时夹到 1。
describe('mapScaleViewport 变异硬化', () => {
  it('全图宽为 0 时比例为 0、文案为空，不能算成占满 100%', () => {
    expect(viewportShare(100, 0)).toBe(0)
    expect(viewportShareText(100, 0)).toBe('')
  })

  it('视口宽为 0 时比例为 0、文案为空', () => {
    expect(viewportShare(0, MAP_W)).toBe(0)
    expect(viewportShareText(0, MAP_W)).toBe('')
  })

  it('小于 1 的合法视口宽按真实比例计，文案保留一位小数', () => {
    expect(viewportShare(0.5, MAP_W)).toBeCloseTo(0.5 / MAP_W, 12)
    expect(viewportShareText(0.5, MAP_W)).toBe('画面约占全图宽的 0.0%')
  })

  it('全图宽小于 1 时视口宽远大于全图，比例夹到 1', () => {
    expect(viewportShare(100, 0.5)).toBe(1)
    expect(viewportShareText(100, 0.5)).toBe('画面约占全图宽的 100.0%')
  })
})
