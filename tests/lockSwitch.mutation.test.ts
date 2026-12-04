import { describe, expect, it } from 'vitest'
import { lockSwitchAllowed, shouldSwitchLock } from '../client/ui/lockSwitch'

// 变异硬化：钉住锁定切换的非字符串候选、零距离、非有限距离、冷却的 0 与小数边界、时钟溢出。
describe('lockSwitch 变异硬化', () => {
  it('非字符串候选（非 null）一律不切', () => {
    expect(shouldSwitchLock(null, 42 as unknown as string, 5, 1, 0)).toBe(false)
  })

  it('候选距离为 0 与小数距离都是合法读数，不被当成坏值', () => {
    expect(shouldSwitchLock(null, 'b', 5, 0, 0)).toBe(true)
    expect(shouldSwitchLock(null, 'b', 5, 0.5, 0)).toBe(true)
  })

  it('候选距离非有限时不切（Infinity 与 NaN 都挡住）', () => {
    expect(shouldSwitchLock(null, 'b', 5, Infinity, 0)).toBe(false)
    expect(shouldSwitchLock(null, 'b', 5, NaN, 0)).toBe(false)
  })

  it('当前目标距离非有限时不切，且小数距离照常比较', () => {
    expect(shouldSwitchLock('a', 'b', Infinity, 1, 0)).toBe(false)
    expect(shouldSwitchLock('a', 'b', 0.5, 0.2, 0)).toBe(true)
  })

  it('冷却为 0 或小数时按真实比较放行', () => {
    expect(lockSwitchAllowed(1000, 1000, 0)).toBe(true)
    expect(lockSwitchAllowed(100.5, 100, 0.2)).toBe(true)
  })

  it('当前时刻或冷却非有限时不放行，无上次切换也不例外', () => {
    expect(lockSwitchAllowed(NaN, null, 100)).toBe(false)
    expect(lockSwitchAllowed(1000, null, Infinity)).toBe(false)
  })

  it('时间差因溢出变成 Infinity 时不放行', () => {
    expect(lockSwitchAllowed(1e308, -1e308, 0)).toBe(false)
  })
})
