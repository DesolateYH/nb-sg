import { describe, expect, it } from 'vitest'
import { lowHpWarning } from '../client/ui/lowHpWarning'

describe('lowHpWarning — 低血告警', () => {
  it('血量高于阈值不告警', () => {
    const w = lowHpWarning(60, 100, 0)
    expect(w.active).toBe(false)
    expect(w.alpha).toBe(0)
  })

  it('低于阈值告警，血量越低脉冲越亮', () => {
    const mid = lowHpWarning(20, 100, 0)
    const low = lowHpWarning(5, 100, 0)
    expect(mid.active).toBe(true)
    expect(low.active).toBe(true)
    expect(low.alpha).toBeGreaterThan(mid.alpha)
  })

  it('脉搏随时间起伏且在 0..1', () => {
    const a = lowHpWarning(10, 100, 0)
    const b = lowHpWarning(10, 100, 500)
    expect(a.alpha).toBeGreaterThanOrEqual(0)
    expect(a.alpha).toBeLessThanOrEqual(1)
    expect(b.alpha).toBeGreaterThanOrEqual(0)
    expect(b.alpha).toBeLessThanOrEqual(1)
    expect(a.alpha).not.toBe(b.alpha)
  })

  it('坏读数不告警、不产出 NaN', () => {
    expect(lowHpWarning(NaN, 100, 0).active).toBe(false)
    expect(lowHpWarning(10, 0, 0).active).toBe(false)
    expect(lowHpWarning(10, 100, NaN).alpha).toBe(0)
  })
})
