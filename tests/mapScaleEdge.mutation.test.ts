import { describe, expect, it } from 'vitest'
import { MAP_H, MAP_W } from '../shared/constants'
import { edgeCornerText, edgeHintText } from '../client/ui/mapScaleEdge'

// 变异硬化：贴角阈值含等于、零/小数阈值、非有限阈值、近边提示的 0 与小数上限。
describe('mapScaleEdge 变异硬化', () => {
  it('阈值为 0 时，恰在角上的点仍说出角名', () => {
    expect(edgeCornerText(0, 0, 0)).toBe('贴着西北角')
  })

  it('非有限阈值一律不说角名，不能因守卫被绕过而误报', () => {
    expect(edgeCornerText(0, 0, Infinity)).toBe('')
  })

  it('小于 1 的小数阈值按真实比较', () => {
    expect(edgeCornerText(0.2, 0.3, 0.5)).toBe('贴着西北角')
  })

  it('距边恰等于阈值时算贴边（北、南、西、东四个方向都含等于）', () => {
    expect(edgeCornerText(100, 100, 100)).toBe('贴着西北角')
    expect(edgeCornerText(100, MAP_H - 100, 100)).toBe('贴着西南角')
    expect(edgeCornerText(MAP_W - 100, 100, 100)).toBe('贴着东北角')
  })

  it('近边提示的上限为 0 时，恰在边上仍提示', () => {
    expect(edgeHintText(0, 5000, 0)).toBe('离西边 0 步')
  })

  it('近边提示的上限为小数时按真实比较', () => {
    expect(edgeHintText(0.2, 5000, 0.5)).toBe('离西边 0 步')
  })
})
