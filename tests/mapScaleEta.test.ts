import { describe, expect, it } from 'vitest'
import { etaLongText, etaRouteText } from '../client/ui/mapScaleEta'

describe('etaLongText — 长路线的耗时读数（超过一分钟写成分秒）', () => {
  it('不足一分钟时仍写秒', () => {
    expect(etaLongText(59, 1)).toBe('约 59 秒')
  })

  it('整分钟写成「约 N 分钟」', () => {
    expect(etaLongText(60, 1)).toBe('约 1 分钟')
  })

  it('超过一分钟时写成分与秒', () => {
    expect(etaLongText(330, 1)).toBe('约 5 分 30 秒')
  })

  it('不足一秒的余量向上取整', () => {
    expect(etaLongText(61.2, 1)).toBe('约 1 分 2 秒')
  })

  it('整条路线一句话：耗时加段数，「约 16 分 40 秒 · 共 4 段」', () => {
    expect(etaRouteText(1000, 1, 300)).toBe('约 16 分 40 秒 · 共 4 段')
  })

  it('空路线或坏速度时整句为空串', () => {
    expect(etaRouteText(0, 1, 300)).toBe('')
    expect(etaRouteText(1000, 0, 300)).toBe('')
  })

  it('坏距离、非正速度返回空串', () => {
    expect(etaLongText(NaN, 1)).toBe('')
    expect(etaLongText(-5, 1)).toBe('')
    expect(etaLongText(100, 0)).toBe('')
    expect(etaLongText(100, Infinity)).toBe('')
  })
})
