import { describe, expect, it } from 'vitest'
import { approachNumber, hudReadout } from '../client/ui/hudTween'

describe('HUD 补间 — 变异硬化（吸附阈值与最小步长不越过目标）', () => {
  it('差值恰为半个单位时不吸附，仍按半衰期走一步（吸附阈值是严格小于 0.5）', () => {
    expect(approachNumber(10, 10.5, 110)).toBe(10.25)
  })

  it('差值小于最小步长时，读数不越过目标（最小步长按剩余距离封顶）', () => {
    const v = hudReadout(10, 10.1, 16.7)
    expect(v).toBeLessThanOrEqual(10.1)
    expect(v).toBeGreaterThan(10)
  })
})
