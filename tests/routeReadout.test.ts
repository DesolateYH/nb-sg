import { describe, expect, it } from 'vitest'
import { routeReadout } from '../client/ui/routeReadout'

describe('routeReadout — 寻路指引一行读数', () => {
  it('把方位、距离、ETA 拼成一句', () => {
    // 正东、300 步、速度 220 → 约 2 秒
    const r = routeReadout(300, 300, 220)
    expect(r).toContain('东')
    expect(r).toContain('300 步')
    expect(r).toContain('约 2 秒')
  })

  it('dx=0（无水平方位）时只报距离与 ETA', () => {
    const r = routeReadout(0, 5, 220)
    expect(r).not.toContain('东')
    expect(r).toContain('5 步')
  })

  it('坏读数返回空串，不画 NaN', () => {
    expect(routeReadout(NaN, 300, 220)).toBe('')
    expect(routeReadout(300, -1, 220)).toBe('')
    expect(routeReadout(300, 300, 0)).toBe('')
  })
})
