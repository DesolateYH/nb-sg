import { describe, expect, it } from 'vitest'
import { bearingLabel, etaText } from '../client/ui/navHints'

// 变异硬化：方位死区的边界（恰为 0.5 个单位仍有方向）、负角度段的八方位取模、
// 耗时的零距离与小于 1 的速度、以及无穷大速度的守卫。
describe('navHints 变异硬化', () => {
  it('位移恰为死区 0.5 时仍报方向（死区不含等于）', () => {
    expect(bearingLabel(0.5, 0)).toBe('东')
    expect(bearingLabel(0, 0.5)).toBe('南')
  })

  it('负角度段（西北方）按八方位取模，不被挪到相邻方位', () => {
    expect(bearingLabel(-1, -1)).toBe('西北')
  })

  it('零距离的耗时为「约 0 秒」，不是空串', () => {
    expect(etaText(0, 220)).toBe('约 0 秒')
  })

  it('无穷大速度是坏输入，耗时为空串，不报「约 0 秒」', () => {
    expect(etaText(100, Infinity)).toBe('')
  })

  it('速度小于 1 的正速度仍按真实速度算耗时', () => {
    expect(etaText(10, 0.5)).toBe('约 20 秒')
  })
})
