import { describe, expect, it } from 'vitest'
import { routeReadout } from '../client/ui/routeReadout'

/** 变异硬化：分隔符精确值、距离为 0 的边界、非有限速度、空段不留悬空分隔符。 */
describe('routeReadout 变异硬化', () => {
  it('三段之间用 " · " 精确分隔', () => {
    expect(routeReadout(300, 300, 220)).toBe('东 · 300 步 · 约 2 秒')
  })

  it('dx=0 时方位段为空，不留前导分隔符', () => {
    expect(routeReadout(0, 5, 220)).toBe('5 步 · 约 1 秒')
  })

  it('距离恰为 0 仍是合法读数（不被当成坏读数）', () => {
    expect(routeReadout(300, 0, 220)).toBe('东 · 0 步 · 约 0 秒')
  })

  it('速度为 Infinity、0 或负数都视为坏读数，返回空串', () => {
    expect(routeReadout(300, 300, Infinity)).toBe('')
    expect(routeReadout(300, 300, 0)).toBe('')
    expect(routeReadout(300, 300, -220)).toBe('')
  })

  it('ETA 溢出为空时不留尾部分隔符', () => {
    const r = routeReadout(0, 1e308, 1e-308)
    expect(r).not.toMatch(/·\s*$/)
    expect(r).not.toMatch(/^\s*·/)
    expect(r.length).toBeGreaterThan(0)
  })
})
